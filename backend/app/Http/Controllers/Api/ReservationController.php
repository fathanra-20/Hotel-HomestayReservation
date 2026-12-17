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

        $result = DB::transaction(function () use ($request, $reservation) {
            $locked = Reservation::where('reservation_id', $reservation->reservation_id)
                ->lockForUpdate()
                ->firstOrFail();
            $refundPaymentId = $this->cancelInternal($locked, $request->user()->user_id);

            return ['reservation' => $locked, 'refund_payment_id' => $refundPaymentId];
        }, 3);

        if ($result['refund_payment_id']) {
            $this->processRefund($result['refund_payment_id']);
        }

        return response()->json([
            'message' => 'Reservasi berhasil dibatalkan.',
            'data' => $this->presentReservation($result['reservation']->fresh()),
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

            $refundPaymentId = null;
            if ($next === 'cancelled') {
                $refundPaymentId = $this->cancelInternal($locked, $request->user()->user_id);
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
                'refund_payment_id' => $refundPaymentId,
                'notify' => match ($next) {
                    'checked_in' => 'checkin',
                    'completed' => 'checkout',
                    default => null,
                },
            ];
        }, 3);

        if ($result['refund_payment_id']) {
            $this->processRefund($result['refund_payment_id']);
        }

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
        $requestedMethod = strtolower((string) ($data['method'] ?? ''));

        if (in_array($requestedMethod, ['tunai', 'cash'], true)) {
            if ($request->user()->role !== 'pengelola') {
                abort(403, 'Pembayaran tunai hanya dapat dicatat oleh pengelola.');
            }

            $result = DB::transaction(function () use ($request, $reservation) {
                $locked = Reservation::whereKey($reservation->reservation_id)->lockForUpdate()->firstOrFail();
                if ($locked->status !== 'pending') {
                    throw ValidationException::withMessages([
                        'status' => 'Reservasi tidak dapat dibayar pada status ini.',
                    ]);
                }

                $payment = Payment::where('reservation_id', $locked->reservation_id)->lockForUpdate()->first();
                if (! $payment) {
                    $payment = Payment::create([
                        'payment_code' => $this->generatePaymentCode(),
                        'reservation_id' => $locked->reservation_id,
                        'method' => 'tunai',
                        'amount' => $locked->total_price,
                        'status' => 'pending',
                    ]);
                }

                if ($payment->status !== 'pending') {
                    throw ValidationException::withMessages([
                        'payment' => 'Pembayaran tidak lagi berstatus pending.',
                    ]);
                }

                $payment->method = 'tunai';
                $payment->gateway = 'cash';
                $payment->status = 'paid';
                $payment->paid_at = now();
                $payment->save();

                $old = $locked->status;
                $locked->status = 'confirmed';
                $locked->save();
                $this->logStatus($locked, $old, 'confirmed', $request->user()->user_id);

                return ['reservation' => $locked, 'payment' => $payment];
            }, 3);

            return $this->paymentResponse(
                $result['reservation'],
                $result['payment'],
                null,
                'Pembayaran tunai berhasil dicatat.',
            );
        }

        $driver = strtolower((string) config('services.payment.driver', 'simulated'));
        $useMidtrans = $driver === 'midtrans';
        $midtrans = $useMidtrans ? app(\App\Services\MidtransGateway::class) : null;

        $prepared = DB::transaction(function () use ($data, $reservation, $useMidtrans) {
            $locked = Reservation::whereKey($reservation->reservation_id)->lockForUpdate()->firstOrFail();
            if ($locked->status !== 'pending') {
                throw ValidationException::withMessages([
                    'status' => 'Reservasi tidak dapat dibayar pada status ini.',
                ]);
            }

            $payment = Payment::where('reservation_id', $locked->reservation_id)->lockForUpdate()->first();
            if (! $payment) {
                $payment = Payment::create([
                    'payment_code' => $this->generatePaymentCode(),
                    'reservation_id' => $locked->reservation_id,
                    'method' => $data['method'] ?? 'transfer',
                    'amount' => $locked->total_price,
                    'status' => 'pending',
                ]);
            }

            if ($payment->status !== 'pending') {
                throw ValidationException::withMessages([
                    'payment' => 'Pembayaran tidak lagi berstatus pending.',
                ]);
            }

            if ($payment->gateway === 'midtrans' && $payment->snap_token && $payment->midtrans_order_id) {
                return [
                    'mode' => 'checkout_ready',
                    'reservation' => $locked,
                    'payment' => $payment,
                ];
            }

            if ($payment->gateway === 'midtrans' && $payment->midtrans_order_id && ! $payment->snap_token) {
                $isInFlight = $payment->gateway_status === 'initializing'
                    && $payment->updated_at
                    && $payment->updated_at->gt(now()->subSeconds(45));
                if ($isInFlight) {
                    return [
                        'mode' => 'initializing',
                        'reservation' => $locked,
                        'payment' => $payment,
                    ];
                }

                $recoveryCheck = $payment->gateway_status !== 'init_rejected';
            } else {
                $recoveryCheck = false;
            }

            $payment->method = $data['method'] ?? $payment->method;
            $payment->amount = (float) $locked->total_price;

            if ($useMidtrans) {
                $payment->gateway = 'midtrans';
                // Keep a stable provider order ID, unique in payments and equal to payment_code.
                $payment->midtrans_order_id = $payment->midtrans_order_id ?: $payment->payment_code;
                $payment->gateway_status = 'initializing';
                $payment->save();

                return [
                    'mode' => 'create_snap',
                    'recovery_check' => $recoveryCheck,
                    'reservation' => $locked,
                    'payment' => $payment,
                ];
            }

            if ($payment->gateway === 'midtrans') {
                throw ValidationException::withMessages([
                    'payment' => 'Pembayaran Midtrans harus diselesaikan atau direkonsiliasi sebelum berpindah gateway.',
                ]);
            }

            $payment->gateway = 'simulated';
            $payment->save();

            return [
                'mode' => 'simulate',
                'reservation' => $locked,
                'payment' => $payment,
            ];
        }, 3);

        if ($prepared['mode'] === 'checkout_ready') {
            return $this->paymentResponse(
                $prepared['reservation'],
                $prepared['payment'],
                $this->snapCheckoutData($prepared['payment']),
                'Snap checkout siap dibuka.',
            );
        }

        if ($prepared['mode'] === 'initializing') {
            return $this->paymentResponse(
                $prepared['reservation'],
                $prepared['payment'],
                null,
                'Transaksi pembayaran sedang disiapkan. Silakan coba kembali sebentar lagi.',
                202,
            );
        }

        if ($prepared['mode'] === 'create_snap') {
            $payment = $prepared['payment'];
            $orderId = (string) $payment->midtrans_order_id;

            if ($prepared['recovery_check']) {
                $reconciled = $this->reconcileMidtransOrder(
                    $midtrans,
                    $prepared['reservation'],
                    $payment,
                    $orderId,
                );
                if ($reconciled !== null) {
                    return $reconciled;
                }
            }

            $gatewayResult = $midtrans->charge([
                'payment' => $payment,
                'amount' => (float) $prepared['reservation']->total_price,
                'method' => $payment->method,
                'order_id' => $orderId,
            ]);

            if (! $gatewayResult['success']) {
                $statusCode = (int) ($gatewayResult['http_status'] ?? 0);
                $errorType = (string) ($gatewayResult['error_type'] ?? '');

                if ($errorType === 'auth_error') {
                    $this->markPaymentInitState($payment->payment_id, $orderId, 'init_rejected');
                    \Illuminate\Support\Facades\Log::error('Midtrans rejected Snap request due to authentication/authorization failure.', [
                        'reservation_id' => $prepared['reservation']->reservation_id,
                        'payment_id' => $payment->payment_id,
                        'order_id' => $orderId,
                        'stage' => 'charge',
                        'http_status' => $statusCode,
                        'error_type' => $errorType,
                    ]);

                    return $this->paymentResponse(
                        $prepared['reservation'],
                        $payment,
                        null,
                        $gatewayResult['message'] ?? 'Konfigurasi autentikasi Midtrans ditolak oleh gateway. Silakan hubungi pengelola.',
                        502,
                    );
                }

                if ($errorType === 'duplicate_order_id') {
                    $reconciled = $this->reconcileMidtransOrder(
                        $midtrans,
                        $prepared['reservation'],
                        $payment,
                        $orderId,
                        failOnUnreachable: false,
                    );
                    if ($reconciled !== null && $reconciled->getStatusCode() === 200) {
                        return $reconciled;
                    }

                    $this->markPaymentInitState($payment->payment_id, $orderId, 'init_uncertain');
                    \Illuminate\Support\Facades\Log::critical('Midtrans rejected duplicate order ID without a local Snap token; manual reconciliation may be required.', [
                        'reservation_id' => $prepared['reservation']->reservation_id,
                        'payment_id' => $payment->payment_id,
                        'order_id' => $orderId,
                        'stage' => 'charge',
                        'http_status' => $statusCode,
                        'error_type' => $errorType,
                    ]);

                    return $this->paymentResponse(
                        $prepared['reservation'],
                        $payment,
                        null,
                        'Midtrans menolak pembuatan ulang transaksi. Pembayaran memerlukan rekonsiliasi.',
                        409,
                    );
                }

                if ($errorType === 'validation_error') {
                    $this->markPaymentInitState($payment->payment_id, $orderId, 'init_rejected');
                    \Illuminate\Support\Facades\Log::warning('Midtrans rejected Snap transaction payload.', [
                        'reservation_id' => $prepared['reservation']->reservation_id,
                        'payment_id' => $payment->payment_id,
                        'order_id' => $orderId,
                        'stage' => 'charge',
                        'http_status' => $statusCode,
                        'error_type' => $errorType,
                        'gateway_message' => $gatewayResult['message'] ?? null,
                    ]);

                    return $this->paymentResponse(
                        $prepared['reservation'],
                        $payment,
                        null,
                        $gatewayResult['message'] ?? 'Data transaksi ditolak oleh Midtrans.',
                        422,
                    );
                }

                $this->markPaymentInitState($payment->payment_id, $orderId, 'init_uncertain');
                \Illuminate\Support\Facades\Log::warning('Midtrans Snap initialization ended with uncertain outcome.', [
                    'reservation_id' => $prepared['reservation']->reservation_id,
                    'payment_id' => $payment->payment_id,
                    'order_id' => $orderId,
                    'stage' => 'charge',
                    'http_status' => $statusCode,
                    'error_type' => $errorType ?: 'unknown',
                ]);

                return $this->paymentResponse(
                    $prepared['reservation'],
                    $payment,
                    null,
                    $gatewayResult['message'] ?? 'Midtrans tidak dapat dihubungi. Silakan coba kembali.',
                    502,
                );
            }

            try {
                $saved = DB::transaction(function () use ($prepared, $gatewayResult, $orderId) {
                    $lockedReservation = Reservation::whereKey($prepared['reservation']->reservation_id)
                        ->lockForUpdate()
                        ->firstOrFail();
                    $lockedPayment = Payment::whereKey($prepared['payment']->payment_id)
                        ->lockForUpdate()
                        ->firstOrFail();

                    if ($lockedPayment->midtrans_order_id !== $orderId
                        || $lockedPayment->status !== 'pending'
                        || $lockedReservation->status !== 'pending') {
                        throw new \RuntimeException('Reservation state changed while creating the Snap token.');
                    }

                    $lockedPayment->gateway = 'midtrans';
                    $lockedPayment->gateway_status = 'snap_created';
                    $lockedPayment->snap_token = $gatewayResult['snap_token'];
                    $lockedPayment->redirect_url = $gatewayResult['redirect_url'] ?? null;
                    $lockedPayment->save();

                    return ['reservation' => $lockedReservation, 'payment' => $lockedPayment];
                }, 3);
            } catch (\Throwable $exception) {
                \Illuminate\Support\Facades\Log::critical('Midtrans created a Snap token but local persistence failed; reconciliation is required.', [
                    'payment_id' => $payment->payment_id,
                    'reservation_id' => $prepared['reservation']->reservation_id,
                    'order_id' => $orderId,
                    'exception' => $exception::class,
                ]);

                return $this->paymentResponse(
                    $prepared['reservation'],
                    $payment,
                    null,
                    'Transaksi Midtrans berhasil dimulai tetapi token belum tersimpan. Pembayaran memerlukan rekonsiliasi.',
                    503,
                );
            }

            return $this->paymentResponse(
                $saved['reservation'],
                $saved['payment'],
                $this->snapCheckoutData($saved['payment']),
                'Snap token berhasil dibuat.',
            );
        }

        // The simulator is also called outside the database transaction, then its result is
        // committed under fresh reservation/payment locks so a stale request cannot confirm.
        $gatewayResult = $this->gateway->charge([
            'payment' => $prepared['payment'],
            'amount' => (float) $prepared['reservation']->total_price,
            'method' => $prepared['payment']->method,
            'simulate_failure' => ! empty($data['simulate_failure']),
        ]);

        if (! $gatewayResult['success']) {
            return $this->paymentResponse(
                $prepared['reservation'],
                $prepared['payment'],
                null,
                $gatewayResult['message'] ?? 'Pembayaran gagal.',
                422,
            );
        }

        $paid = DB::transaction(function () use ($prepared, $request) {
            $lockedReservation = Reservation::whereKey($prepared['reservation']->reservation_id)
                ->lockForUpdate()
                ->firstOrFail();
            $lockedPayment = Payment::whereKey($prepared['payment']->payment_id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedReservation->status !== 'pending' || $lockedPayment->status !== 'pending') {
                throw ValidationException::withMessages([
                    'payment' => 'Reservasi atau pembayaran sudah berubah; silakan periksa status terbaru.',
                ]);
            }

            $lockedPayment->status = 'paid';
            $lockedPayment->gateway_status = 'simulated_paid';
            $lockedPayment->paid_at = now();
            $lockedPayment->save();

            $old = $lockedReservation->status;
            $lockedReservation->status = 'confirmed';
            $lockedReservation->save();
            $this->logStatus($lockedReservation, $old, 'confirmed', $request->user()->user_id);

            return ['reservation' => $lockedReservation, 'payment' => $lockedPayment];
        }, 3);

        return $this->paymentResponse(
            $paid['reservation'],
            $paid['payment'],
            null,
            'Pembayaran simulasi berhasil.',
        );
    }

    private function cancelInternal(Reservation $reservation, int $actorId): ?int
    {
        if (! in_array($reservation->status, ['pending', 'confirmed'], true)) {
            throw ValidationException::withMessages([
                'status' => 'Reservasi tidak dapat dibatalkan pada status ini.',
            ]);
        }

        $payment = Payment::where('reservation_id', $reservation->reservation_id)
            ->lockForUpdate()
            ->first();
        $refundPaymentId = null;
        if ($payment && $payment->status === 'pending') {
            $payment->status = 'cancelled';
            $payment->save();
        } elseif ($payment && $payment->status === 'paid'
            && in_array($payment->gateway, ['midtrans', 'simulated'], true)) {
            $refundPaymentId = (int) $payment->payment_id;
        }

        $old = $reservation->status;
        $reservation->status = 'cancelled';
        $reservation->save();
        $this->logStatus($reservation, $old, 'cancelled', $actorId);

        return $refundPaymentId;
    }

    private function processRefund(int $paymentId): void
    {
        $payment = Payment::find($paymentId);
        if (! $payment || $payment->status !== 'paid') {
            return;
        }

        $gateway = match ($payment->gateway) {
            'midtrans' => app(\App\Services\MidtransGateway::class),
            'simulated' => new \App\Services\SimulatedGateway(),
            default => null,
        };

        if (! $gateway) {
            return;
        }

        // Provider I/O is outside the reservation/payment lock transaction.
        $refundResult = $gateway->refund([
            'payment' => $payment,
            'amount' => (float) $payment->amount,
        ]);

        if (! $refundResult['success']) {
            \Illuminate\Support\Facades\Log::error('Reservation cancelled, but provider refund did not complete.', [
                'payment_id' => $payment->payment_id,
                'reservation_id' => $payment->reservation_id,
            ]);

            return;
        }

        DB::transaction(function () use ($payment) {
            $reservation = Reservation::whereKey($payment->reservation_id)->lockForUpdate()->first();
            $lockedPayment = Payment::whereKey($payment->payment_id)->lockForUpdate()->first();

            if ($reservation && $reservation->status === 'cancelled' && $lockedPayment?->status === 'paid') {
                $lockedPayment->status = 'refunded';
                $lockedPayment->gateway_status = 'refunded';
                $lockedPayment->save();
            }
        }, 3);
    }

    private function reconcileMidtransOrder(
        \App\Services\MidtransGateway $midtrans,
        Reservation $reservation,
        Payment $payment,
        string $orderId,
        bool $failOnUnreachable = true,
    ) {
        $remoteStatus = $midtrans->status($orderId);
        if (! ($remoteStatus['success'] ?? false)) {
            if (! $failOnUnreachable) {
                return null;
            }

            if (! empty($remoteStatus['auth_error'])) {
                $this->markPaymentInitState($payment->payment_id, $orderId, 'init_rejected');
                \Illuminate\Support\Facades\Log::error('Midtrans status check failed due to authentication/authorization failure.', [
                    'payment_id' => $payment->payment_id,
                    'order_id' => $orderId,
                    'http_status' => (int) ($remoteStatus['http_status'] ?? 0),
                ]);

                return $this->paymentResponse(
                    $reservation,
                    $payment,
                    null,
                    'Konfigurasi autentikasi Midtrans ditolak oleh gateway. Silakan hubungi pengelola.',
                    502,
                );
            }

            $this->markPaymentInitState($payment->payment_id, $orderId, 'init_uncertain');

            return $this->paymentResponse(
                $reservation,
                $payment,
                null,
                'Status transaksi sebelumnya belum dapat diverifikasi. Jangan membuat pembayaran baru; silakan coba rekonsiliasi kembali.',
                503,
            );
        }

        if (! empty($remoteStatus['not_found'])) {
            return null;
        }

        if (! empty($remoteStatus['status'])) {
            $remoteData = $remoteStatus['data'] ?? [];
            app(\App\Services\MidtransPaymentSync::class)->apply(
                $orderId,
                (string) $remoteStatus['status'],
                isset($remoteData['fraud_status']) ? (string) $remoteData['fraud_status'] : null,
                isset($remoteData['gross_amount']) ? (string) $remoteData['gross_amount'] : null,
            );
        }

        $latestReservation = Reservation::findOrFail($reservation->reservation_id);
        $latestPayment = Payment::findOrFail($payment->payment_id);

        if ($latestPayment->status === 'paid') {
            return $this->paymentResponse(
                $latestReservation,
                $latestPayment,
                null,
                'Pembayaran sudah diterima dan dikonfirmasi.',
                200,
            );
        }

        if (in_array($latestPayment->status, ['cancelled', 'expired', 'failed'], true)) {
            return $this->paymentResponse(
                $latestReservation,
                $latestPayment,
                null,
                'Transaksi Midtrans sebelumnya berstatus '.$latestPayment->status.'. Pembayaran memerlukan rekonsiliasi atau reservasi baru.',
                409,
            );
        }

        return $this->paymentResponse(
            $latestReservation,
            $latestPayment,
            null,
            'Transaksi Midtrans sudah tercatat tetapi token lokal tidak tersedia. Pembayaran memerlukan rekonsiliasi; token baru tidak dibuat.',
            409,
        );
    }

    private function markPaymentInitState(int $paymentId, string $orderId, string $gatewayStatus): void
    {
        try {
            DB::transaction(function () use ($paymentId, $orderId, $gatewayStatus) {
                $lockedPayment = Payment::whereKey($paymentId)->lockForUpdate()->first();
                if (! $lockedPayment
                    || $lockedPayment->status !== 'pending'
                    || $lockedPayment->snap_token !== null
                    || $lockedPayment->midtrans_order_id !== $orderId
                    || $lockedPayment->gateway_status !== 'initializing') {
                    return;
                }

                $lockedPayment->gateway_status = $gatewayStatus;
                $lockedPayment->save();
            }, 3);
        } catch (\Throwable) {
            // Best-effort state marker; never mask the primary gateway response.
        }
    }

    private function snapCheckoutData(Payment $payment): array
    {
        return [
            'gateway' => 'midtrans',
            'order_id' => $payment->midtrans_order_id,
            'snap_token' => $payment->snap_token,
            'redirect_url' => $payment->redirect_url,
        ];
    }

    private function paymentResponse(
        Reservation $reservation,
        Payment $payment,
        ?array $checkout,
        string $message,
        int $status = 200,
    ) {
        $freshReservation = $reservation->fresh();
        $freshPayment = $payment->fresh();

        return response()->json([
            'message' => $message,
            'data' => [
                'reservation' => $this->presentReservation($freshReservation),
                'payment' => $this->presentPayment($freshPayment),
                'checkout' => $checkout,
                'state' => $freshPayment->status,
            ],
        ], $status);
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
