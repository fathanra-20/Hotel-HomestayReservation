<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreReservationRequest;
use App\Models\Payment;
use App\Models\Reservation;
use App\Models\ReservationStatusLog;
use App\Models\Room;
use App\Models\RoomType;
use App\Services\PaymentGateway;
use App\Services\ReservationNotifier;
use App\Services\VoucherService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ReservationController extends Controller
{
    use PresentsData;

    public function __construct(
        private PaymentGateway $gateway,
        private VoucherService $voucherService,
        private ReservationNotifier $notifier,
    ) {
    }

    public function index(Request $request)
    {
        $user = $request->user();
        $query = Reservation::with(['user', 'room.roomType', 'payment', 'statusLogs'])
            ->orderByDesc('created_at');

        if ($user->role !== 'pengelola') {
            $query->where('user_id', $user->user_id);
        }

        if ($request->filled('status') && $request->input('status') !== 'all') {
            $query->where('status', $request->input('status'));
        }
        if ($request->filled('date')) {
            $query->whereDate('check_in', $request->input('date'));
        }
        if ($request->filled('check_in_from')) {
            $query->where('check_in', '>=', $request->input('check_in_from'));
        }
        if ($request->filled('check_in_to')) {
            $query->where('check_in', '<=', $request->input('check_in_to'));
        }
        if ($request->filled('search')) {
            $search = '%'.$request->input('search').'%';
            $query->where(function ($sub) use ($search) {
                $sub->where('booking_code', 'like', $search)
                    ->orWhereHas('user', fn ($q) => $q->where('name', 'like', $search));
            });
        }

        return response()->json([
            'data' => $query->get()->map(fn (Reservation $reservation) => $this->presentReservation($reservation))->values(),
        ]);
    }

    public function store(StoreReservationRequest $request)
    {
        $data = $request->validated();
        $user = $request->user();

        $reservation = DB::transaction(function () use ($data, $user) {
            $checkIn = Carbon::parse($data['check_in'])->startOfDay();
            $checkOut = Carbon::parse($data['check_out'])->startOfDay();
            $nights = (int) $checkIn->diffInDays($checkOut);

            if ($nights < 1) {
                throw ValidationException::withMessages([
                    'check_out' => 'Tanggal check-out harus setelah tanggal check-in.',
                ]);
            }

            // Resolve the room type without taking a room lock first. Every booking
            // then locks in the same order: room type, rooms by primary key, reservations.
            if (! empty($data['room_id'])) {
                $roomTypeId = (int) Room::whereKey($data['room_id'])->value('room_type_id');

                if ($roomTypeId < 1) {
                    abort(404, 'Kamar tidak ditemukan.');
                }

                if (! empty($data['room_type_id']) && (int) $data['room_type_id'] !== $roomTypeId) {
                    throw ValidationException::withMessages([
                        'room_id' => 'Kamar tidak termasuk dalam tipe kamar yang dipilih.',
                    ]);
                }
            } else {
                $roomTypeId = (int) $data['room_type_id'];
            }

            // This existing parent row is the serialization point for all bookings
            // of a room type, including requests where no overlapping reservation row exists yet.
            $roomType = RoomType::whereKey($roomTypeId)
                ->lockForUpdate()
                ->first();

            if (! $roomType) {
                abort(404, 'Tipe kamar tidak ditemukan.');
            }

            if ((int) $data['guest_count'] > (int) $roomType->capacity) {
                throw ValidationException::withMessages([
                    'guest_count' => 'Jumlah tamu melebihi kapasitas kamar.',
                ]);
            }

            // Lock all units in a stable order, including maintenance units, so a
            // room cannot change status/type while this allocation is being decided.
            $rooms = Room::where('room_type_id', $roomTypeId)
                ->orderBy('room_id')
                ->lockForUpdate()
                ->get();
            $activeRooms = $rooms->where('status', 'Aktif')->values();

            if ($activeRooms->isEmpty()) {
                throw ValidationException::withMessages([
                    'room_type_id' => "Kamar tipe {$roomType->name} tidak tersedia pada tanggal yang dipilih. Silakan pilih tanggal atau tipe kamar lain.",
                ]);
            }

            if (! empty($data['room_id'])) {
                $selectedRoom = $activeRooms->firstWhere('room_id', (int) $data['room_id']);

                if (! $selectedRoom) {
                    throw ValidationException::withMessages([
                        'room_id' => 'Kamar yang dipilih tidak aktif atau tidak tersedia.',
                    ]);
                }

                $candidateRooms = collect([$selectedRoom]);
            } else {
                $candidateRooms = $activeRooms;
            }

            $activeStatuses = ['pending', 'confirmed', 'checked_in'];
            $overlapping = Reservation::whereIn('room_id', $candidateRooms->pluck('room_id'))
                ->whereIn('status', $activeStatuses)
                ->where('check_in', '<', $checkOut->toDateString())
                ->where('check_out', '>', $checkIn->toDateString())
                ->orderBy('reservation_id')
                ->lockForUpdate()
                ->get();

            $occupiedRoomIds = $overlapping->pluck('room_id')->unique();
            $availableRooms = $candidateRooms
                ->reject(fn (Room $room) => $occupiedRoomIds->contains($room->room_id))
                ->values();

            if ($availableRooms->isEmpty()) {
                $field = ! empty($data['room_id']) ? 'room_id' : 'room_type_id';
                $message = ! empty($data['room_id'])
                    ? 'Kamar yang dipilih tidak tersedia pada tanggal tersebut.'
                    : "Kamar tipe {$roomType->name} tidak tersedia pada tanggal yang dipilih. Silakan pilih tanggal atau tipe kamar lain.";

                throw ValidationException::withMessages([$field => $message]);
            }

            $room = $availableRooms->first();
            $pricePerNight = (float) $roomType->price;
            $subtotal = round($pricePerNight * $nights, 2);
            $voucher = null;
            $discount = 0.0;

            if (! empty($data['voucher_code'])) {
                $resolved = $this->voucherService->resolve($data['voucher_code'], $subtotal, true);
                $voucher = $resolved['voucher'];
                $discount = $resolved['discount'];
            }

            $taxAndService = round($subtotal * 0.11);
            $totalPrice = round(max(0, $subtotal - $discount + $taxAndService), 2);

            $reservation = Reservation::create([
                'booking_code' => $this->generateBookingCode(),
                'user_id' => $user->user_id,
                'room_id' => $room->room_id,
                'check_in' => $checkIn->toDateString(),
                'check_out' => $checkOut->toDateString(),
                'total_nights' => $nights,
                'guest_count' => (int) $data['guest_count'],
                'price_per_night' => $pricePerNight,
                'total_price' => $totalPrice,
                'voucher_code' => $voucher?->code,
                'discount_amount' => $discount,
                'status' => 'pending',
                'payment_deadline' => now()->addHour(),
            ]);

            if ($voucher) {
                $voucher->increment('used_count');
            }

            Payment::create([
                'payment_code' => $this->generatePaymentCode(),
                'reservation_id' => $reservation->reservation_id,
                'method' => $data['payment_method'] ?? 'transfer',
                'amount' => $totalPrice,
                'status' => 'pending',
                'paid_at' => null,
            ]);

            $this->logStatus($reservation, null, 'pending', $user->user_id);

            return $reservation;
        }, 3);

        return response()->json([
            'message' => 'Reservasi berhasil dibuat.',
            'data' => $this->presentReservation($reservation->fresh()),
        ], 201);
    }

    public function show(Request $request, Reservation $reservation)
    {
        $this->authorizeView($request, $reservation);

        return response()->json(['data' => $this->presentReservation($reservation)]);
    }

    public function logs(Request $request, Reservation $reservation)
    {
        $this->authorizeView($request, $reservation);
        $reservation->load('statusLogs');

        return response()->json([
            'data' => $reservation->statusLogs->map(fn ($log) => [
                'log_id' => $log->log_id,
                'reservation_id' => $log->reservation_id,
                'old_status' => $log->old_status,
                'new_status' => $log->new_status,
                'changed_by' => $log->changed_by,
                'changed_at' => $log->changed_at?->toIso8601String(),
                'note' => '',
            ])->values(),
        ]);
    }

    public function cancel(Request $request, Reservation $reservation)
    {
        $this->authorizeView($request, $reservation);

        $locked = DB::transaction(function () use ($request, $reservation) {
            $locked = Reservation::where('reservation_id', $reservation->reservation_id)->lockForUpdate()->firstOrFail();
            $this->cancelInternal($locked, $request->user()->user_id);

            return $locked;
        });

        return response()->json([
            'message' => 'Reservasi berhasil dibatalkan.',
            'data' => $this->presentReservation($locked->fresh()),
        ]);
    }

    public function updateStatus(Request $request, Reservation $reservation)
    {
        $data = $request->validate([
            'status' => ['required', 'in:pending,confirmed,checked_in,completed,cancelled'],
        ]);

        $result = DB::transaction(function () use ($data, $request, $reservation) {
            $locked = Reservation::where('reservation_id', $reservation->reservation_id)
                ->lockForUpdate()
                ->firstOrFail();

            $next = $data['status'];
            $transitions = [
                'pending' => ['cancelled'],
                'confirmed' => ['checked_in', 'cancelled'],
                'checked_in' => ['completed'],
                'completed' => [],
                'cancelled' => [],
            ];

            if (! in_array($next, $transitions[$locked->status] ?? [], true)) {
                throw ValidationException::withMessages([
                    'status' => 'Perubahan status reservasi tidak diizinkan.',
                ]);
            }

            if ($next === 'cancelled') {
                $this->cancelInternal($locked, $request->user()->user_id);
            } else {
                if ($next === 'checked_in') {
                    $locked->load('payment');
                    if ($locked->payment?->status !== 'paid') {
                        throw ValidationException::withMessages([
                            'status' => 'Check-in ditolak: pembayaran belum lunas.',
                        ]);
                    }
                }

                $old = $locked->status;
                $locked->status = $next;
                $locked->save();
                $this->logStatus($locked, $old, $next, $request->user()->user_id);
            }

            return [
                'reservation' => $locked,
                'notify' => match ($next) {
                    'checked_in' => 'checkin',
                    'completed' => 'checkout',
                    default => null,
                },
            ];
        });

        $fresh = $result['reservation']->fresh();
        if ($result['notify'] === 'checkin') {
            $this->notifier->reservationCheckedIn($fresh);
        }
        if ($result['notify'] === 'checkout') {
            $this->notifier->reservationCompleted($fresh);
        }

        return response()->json([
            'message' => 'Status reservasi berhasil diperbarui.',
            'data' => $this->presentReservation($fresh),
        ]);
    }

    public function pay(Request $request, Reservation $reservation)
    {
        $this->authorizeView($request, $reservation);
        $data = $request->validate([
            'method' => ['nullable', 'string', 'max:50'],
            'simulate_failure' => ['nullable', 'boolean'],
        ]);

        $locked = DB::transaction(function () use ($data, $request, $reservation) {
            $locked = Reservation::where('reservation_id', $reservation->reservation_id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($locked->status !== 'pending') {
                throw ValidationException::withMessages([
                    'status' => 'Reservasi tidak dapat dibayar pada status ini.',
                ]);
            }

            $payment = Payment::where('reservation_id', $locked->reservation_id)
                ->lockForUpdate()
                ->first();

            if (! $payment) {
                $payment = Payment::create([
                    'payment_code' => $this->generatePaymentCode(),
                    'reservation_id' => $locked->reservation_id,
                    'method' => $data['method'] ?? 'transfer',
                    'amount' => $locked->total_price,
                    'status' => 'pending',
                    'paid_at' => null,
                ]);
            }

            $result = $this->gateway->charge([
                'payment' => $payment,
                'amount' => (float) $locked->total_price,
                'method' => $data['method'] ?? $payment->method,
                'simulate_failure' => ! empty($data['simulate_failure']),
            ]);

            if (! $result['success']) {
                throw ValidationException::withMessages([
                    'payment' => $result['message'] ?? 'Pembayaran gagal.',
                ]);
            }

            if (! empty($result['snap_token'])) {
                // Midtrans Snap: reservation stays pending until Midtrans confirms settlement.
                $payment->method = $data['method'] ?? $payment->method;
                $payment->amount = (float) $locked->total_price;
                $payment->status = 'pending';
                $payment->save();

                return response()->json([
                    'message' => 'Snap token berhasil dibuat. Selesaikan pembayaran melalui Midtrans.',
                    'data' => [
                        'snap_token' => $result['snap_token'],
                        'order_id' => $result['order_id'],
                        'redirect_url' => $result['redirect_url'] ?? null,
                    ],
                ]);
            }

            $payment->method = $data['method'] ?? $payment->method;
            $payment->amount = (float) $locked->total_price;
            $payment->status = 'paid';
            $payment->paid_at = now();
            $payment->save();

            $old = $locked->status;
            $locked->status = 'confirmed';
            $locked->save();
            $this->logStatus($locked, $old, 'confirmed', $request->user()->user_id);

            return $locked;
        });

        $fresh = $locked->fresh();

        return response()->json([
            'message' => 'Pembayaran berhasil.',
            'data' => $this->presentReservation($fresh),
        ]);
    }

    private function cancelInternal(Reservation $reservation, int $actorId): void
    {
        if (! in_array($reservation->status, ['pending', 'confirmed'], true)) {
            throw ValidationException::withMessages([
                'status' => 'Reservasi tidak dapat dibatalkan pada status ini.',
            ]);
        }

        $payment = Payment::where('reservation_id', $reservation->reservation_id)->lockForUpdate()->first();
        if ($payment && $payment->status === 'paid') {
            $result = $this->gateway->refund(['payment' => $payment, 'amount' => (float) $payment->amount]);
            if ($result['success']) {
                $payment->status = 'refunded';
                $payment->save();
            }
        }

        $old = $reservation->status;
        $reservation->status = 'cancelled';
        $reservation->save();
        $this->logStatus($reservation, $old, 'cancelled', $actorId);
    }

    private function logStatus(Reservation $reservation, ?string $oldStatus, string $newStatus, ?int $changedBy): void
    {
        ReservationStatusLog::create([
            'reservation_id' => $reservation->reservation_id,
            'old_status' => $oldStatus,
            'new_status' => $newStatus,
            'changed_by' => $changedBy,
            'changed_at' => now(),
        ]);
    }

    private function authorizeView(Request $request, Reservation $reservation): void
    {
        $user = $request->user();
        if ($user->role !== 'pengelola' && (int) $reservation->user_id !== (int) $user->user_id) {
            abort(403, 'Anda tidak memiliki akses ke reservasi ini.');
        }
    }

    private function generateBookingCode(): string
    {
        do {
            $code = 'BK-'.now()->format('Ymd').'-'.Str::upper(Str::random(6));
        } while (Reservation::where('booking_code', $code)->exists());

        return $code;
    }

    private function generatePaymentCode(): string
    {
        do {
            $code = 'PAY-'.now()->format('Ymd').'-'.Str::upper(Str::random(6));
        } while (Payment::where('payment_code', $code)->exists());

        return $code;
    }
}
