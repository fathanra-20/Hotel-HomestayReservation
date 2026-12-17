<?php

namespace App\Services;

use App\Exceptions\BusinessRuleException;
use App\Models\Payment;
use App\Models\Reservation;
use App\Models\Room;
use App\Models\User;
use Carbon\Carbon;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ReservationService
{
    public function __construct(
        private readonly AvailabilityService $availabilityService,
        private readonly ReservationStatusService $statusService,
        private readonly PaymentService $paymentService,
    ) {
    }

    /**
     * Create a pending reservation for an authenticated customer with 15-minute deadline.
     */
    public function createReservation(
        User $customer,
        int $roomId,
        string|CarbonInterface $checkIn,
        string|CarbonInterface $checkOut,
        int $guestCount,
    ): Reservation {
        if ($customer->role !== User::ROLE_PELANGGAN) {
            throw new BusinessRuleException('Hanya pelanggan terautentikasi yang dapat membuat reservasi.', 403);
        }

        if ($guestCount <= 0) {
            throw new BusinessRuleException('Jumlah tamu harus lebih besar dari 0.', 422);
        }

        [$checkInDate, $checkOutDate] = $this->availabilityService->normalizeDateRange($checkIn, $checkOut);
        $totalNights = $checkInDate->diffInDays($checkOutDate);

        return DB::transaction(function () use ($customer, $roomId, $checkInDate, $checkOutDate, $totalNights, $guestCount): Reservation {
            // Lock target room row to serialize concurrent booking attempts on the same room.
            $room = Room::query()
                ->with('roomType')
                ->where('room_id', $roomId)
                ->lockForUpdate()
                ->firstOrFail();

            if ($room->status !== Room::STATUS_AKTIF) {
                throw new BusinessRuleException('Kamar sedang tidak aktif atau dalam perbaikan.', 409);
            }

            if ($room->roomType === null) {
                throw new BusinessRuleException('Tipe kamar untuk kamar ini tidak ditemukan.', 422);
            }

            if ($guestCount > $room->roomType->capacity) {
                throw new BusinessRuleException(
                    "Jumlah tamu ({$guestCount}) melebihi kapasitas tipe kamar ({$room->roomType->capacity}).",
                    422
                );
            }

            if ($this->availabilityService->hasOverlappingBlockingReservation($roomId, $checkInDate, $checkOutDate)) {
                throw new BusinessRuleException('Kamar tidak tersedia pada rentang tanggal yang dipilih.', 409);
            }

            $pricePerNight = $room->roomType->price;
            $totalPrice = number_format((float) $pricePerNight * $totalNights, 2, '.', '');

            $reservation = Reservation::create([
                'booking_code' => $this->generateUniqueBookingCode(),
                'user_id' => $customer->user_id,
                'room_id' => $room->room_id,
                'check_in' => $checkInDate->toDateString(),
                'check_out' => $checkOutDate->toDateString(),
                'total_nights' => $totalNights,
                'guest_count' => $guestCount,
                'price_per_night' => $pricePerNight,
                'total_price' => $totalPrice,
                'status' => Reservation::STATUS_PENDING,
                'payment_deadline' => Carbon::now()->addMinutes(15),
            ]);

            $this->statusService->recordLog(
                $reservation,
                null,
                Reservation::STATUS_PENDING,
                $customer->user_id
            );

            return $reservation->load(['room.roomType', 'user', 'statusLogs']);
        });
    }

    /**
     * Expire a single pending reservation if its payment deadline has passed.
     */
    public function expirePendingIfNeeded(Reservation $reservation): Reservation
    {
        return DB::transaction(function () use ($reservation): Reservation {
            $lockedReservation = Reservation::query()
                ->where('reservation_id', $reservation->reservation_id)
                ->lockForUpdate()
                ->firstOrFail();

            $this->statusService->expireIfPastDeadline($lockedReservation);

            return $lockedReservation;
        });
    }

    /**
     * Cancel an eligible (pending or confirmed) reservation.
     * Refunds full paid amount (simulated) if the reservation was confirmed and paid.
     */
    public function cancelReservation(Reservation $reservation, User $actor): Reservation
    {
        if (! in_array($actor->role, [User::ROLE_PELANGGAN, User::ROLE_PENGELOLA], true)) {
            throw new BusinessRuleException('Peran pengguna tidak diizinkan membatalkan reservasi.', 403);
        }

        if ($actor->role === User::ROLE_PELANGGAN && $reservation->user_id !== $actor->user_id) {
            throw new BusinessRuleException('Pelanggan tidak dapat membatalkan reservasi milik pelanggan lain.', 403);
        }

        $result = DB::transaction(function () use ($reservation, $actor): array {
            $lockedReservation = Reservation::query()
                ->where('reservation_id', $reservation->reservation_id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($this->statusService->expireIfPastDeadline($lockedReservation)) {
                return ['expired' => true, 'reservation' => $lockedReservation];
            }

            if (! in_array($lockedReservation->status, [Reservation::STATUS_PENDING, Reservation::STATUS_CONFIRMED], true)) {
                throw new BusinessRuleException(
                    "Reservasi berstatus '{$lockedReservation->status}' tidak dapat dibatalkan.",
                    409
                );
            }

            $oldStatus = $lockedReservation->status;

            if ($oldStatus === Reservation::STATUS_CONFIRMED) {
                $lockedPayment = Payment::query()
                    ->where('reservation_id', $lockedReservation->reservation_id)
                    ->lockForUpdate()
                    ->first();

                if ($lockedPayment !== null && $lockedPayment->status === Payment::STATUS_PAID) {
                    $this->paymentService->refundPaidPayment($lockedPayment);
                }
            }

            $lockedReservation->status = Reservation::STATUS_CANCELLED;
            $lockedReservation->save();

            $this->statusService->recordLog(
                $lockedReservation,
                $oldStatus,
                Reservation::STATUS_CANCELLED,
                $actor->user_id
            );

            return ['expired' => false, 'reservation' => $lockedReservation->load(['payment', 'statusLogs'])];
        });

        if ($result['expired']) {
            throw new BusinessRuleException('Reservasi sudah melewati batas waktu pembayaran dan telah dibatalkan otomatis.', 409);
        }

        return $result['reservation'];
    }

    /**
     * Transition a confirmed reservation to checked_in (manager only).
     */
    public function checkIn(Reservation $reservation, User $manager): Reservation
    {
        if ($manager->role !== User::ROLE_PENGELOLA) {
            throw new BusinessRuleException('Hanya pengelola yang dapat melakukan check-in.', 403);
        }

        return DB::transaction(function () use ($reservation, $manager): Reservation {
            $lockedReservation = Reservation::query()
                ->where('reservation_id', $reservation->reservation_id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedReservation->status !== Reservation::STATUS_CONFIRMED) {
                throw new BusinessRuleException('Check-in hanya diizinkan untuk reservasi berstatus confirmed.', 409);
            }

            $lockedReservation->status = Reservation::STATUS_CHECKED_IN;
            $lockedReservation->save();

            $this->statusService->recordLog(
                $lockedReservation,
                Reservation::STATUS_CONFIRMED,
                Reservation::STATUS_CHECKED_IN,
                $manager->user_id
            );

            return $lockedReservation->load(['payment', 'statusLogs']);
        });
    }

    /**
     * Transition a checked_in reservation to completed (manager only).
     */
    public function complete(Reservation $reservation, User $manager): Reservation
    {
        if ($manager->role !== User::ROLE_PENGELOLA) {
            throw new BusinessRuleException('Hanya pengelola yang dapat menyelesaikan reservasi.', 403);
        }

        return DB::transaction(function () use ($reservation, $manager): Reservation {
            $lockedReservation = Reservation::query()
                ->where('reservation_id', $reservation->reservation_id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedReservation->status !== Reservation::STATUS_CHECKED_IN) {
                throw new BusinessRuleException('Penyelesaian reservasi hanya diizinkan untuk status checked_in.', 409);
            }

            $lockedReservation->status = Reservation::STATUS_COMPLETED;
            $lockedReservation->save();

            $this->statusService->recordLog(
                $lockedReservation,
                Reservation::STATUS_CHECKED_IN,
                Reservation::STATUS_COMPLETED,
                $manager->user_id
            );

            return $lockedReservation->load(['payment', 'statusLogs']);
        });
    }

    private function generateUniqueBookingCode(): string
    {
        do {
            $code = 'RSV-' . Carbon::now()->format('Ymd') . '-' . Str::upper(Str::random(6));
        } while (Reservation::query()->where('booking_code', $code)->exists());

        return $code;
    }
}
