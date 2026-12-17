<?php

namespace App\Services;

use App\Exceptions\BusinessRuleException;
use App\Models\Payment;
use App\Models\Reservation;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PaymentService
{
    public function __construct(
        private readonly ReservationStatusService $statusService,
    ) {
    }

    /**
     * Initialize or process a customer payment for a reservation.
     * Supports tunai, qris, and transfer. Duplicate paid requests are handled idempotently.
     */
    public function processPayment(
        Reservation $reservation,
        User $customer,
        string $method,
        bool $simulateSuccess = true,
    ): Payment {
        if ($customer->role !== User::ROLE_PELANGGAN) {
            throw new BusinessRuleException('Hanya pelanggan yang dapat melakukan pembayaran reservasi.', 403);
        }

        if ($reservation->user_id !== $customer->user_id) {
            throw new BusinessRuleException('Anda tidak berhak membayar reservasi milik pengguna lain.', 403);
        }

        if (! in_array($method, Payment::METHODS, true)) {
            throw new BusinessRuleException('Metode pembayaran tidak valid. Gunakan tunai, qris, atau transfer.', 422);
        }

        $result = DB::transaction(function () use ($reservation, $customer, $method, $simulateSuccess): array {
            $lockedReservation = Reservation::query()
                ->where('reservation_id', $reservation->reservation_id)
                ->lockForUpdate()
                ->firstOrFail();

            $lockedPayment = Payment::query()
                ->where('reservation_id', $lockedReservation->reservation_id)
                ->lockForUpdate()
                ->first();

            if ($this->statusService->expireIfPastDeadline($lockedReservation)) {
                return ['expired' => true, 'payment' => $lockedPayment];
            }

            if (
                $lockedReservation->status === Reservation::STATUS_CONFIRMED
                && $lockedPayment !== null
                && $lockedPayment->status === Payment::STATUS_PAID
            ) {
                return ['expired' => false, 'payment' => $lockedPayment];
            }

            if ($lockedReservation->status !== Reservation::STATUS_PENDING) {
                throw new BusinessRuleException(
                    "Pembayaran tidak dapat diproses untuk reservasi berstatus '{$lockedReservation->status}'.",
                    409
                );
            }

            $payment = $lockedPayment ?? new Payment([
                'payment_code' => $this->generateUniquePaymentCode(),
                'reservation_id' => $lockedReservation->reservation_id,
                'status' => Payment::STATUS_PENDING,
            ]);

            $payment->method = $method;
            $payment->amount = $lockedReservation->total_price;

            if ($method === Payment::METHOD_TUNAI) {
                $payment->status = Payment::STATUS_PENDING;
                $payment->paid_at = null;
                $payment->save();

                return ['expired' => false, 'payment' => $payment];
            }

            if (! $simulateSuccess) {
                $payment->status = Payment::STATUS_PENDING;
                $payment->paid_at = null;
                $payment->save();

                return ['expired' => false, 'payment' => $payment];
            }

            $payment->status = Payment::STATUS_PAID;
            $payment->paid_at = Carbon::now();
            $payment->save();

            $lockedReservation->status = Reservation::STATUS_CONFIRMED;
            $lockedReservation->save();

            $this->statusService->recordLog(
                $lockedReservation,
                Reservation::STATUS_PENDING,
                Reservation::STATUS_CONFIRMED,
                $customer->user_id
            );

            return ['expired' => false, 'payment' => $payment];
        });

        if ($result['expired']) {
            throw new BusinessRuleException('Batas waktu pembayaran telah berakhir. Reservasi dibatalkan otomatis.', 409);
        }

        return $result['payment'];
    }

    /**
     * Confirm cash payment receipt by a manager within the 15-minute payment deadline.
     */
    public function confirmCashPayment(Reservation $reservation, User $manager): Payment
    {
        if ($manager->role !== User::ROLE_PENGELOLA) {
            throw new BusinessRuleException('Hanya pengelola yang dapat mengonfirmasi pembayaran tunai.', 403);
        }

        $result = DB::transaction(function () use ($reservation, $manager): array {
            $lockedReservation = Reservation::query()
                ->where('reservation_id', $reservation->reservation_id)
                ->lockForUpdate()
                ->firstOrFail();

            $lockedPayment = Payment::query()
                ->where('reservation_id', $lockedReservation->reservation_id)
                ->lockForUpdate()
                ->first();

            if ($this->statusService->expireIfPastDeadline($lockedReservation)) {
                return ['expired' => true, 'payment' => $lockedPayment];
            }

            if (
                $lockedReservation->status === Reservation::STATUS_CONFIRMED
                && $lockedPayment !== null
                && $lockedPayment->status === Payment::STATUS_PAID
                && $lockedPayment->method === Payment::METHOD_TUNAI
            ) {
                return ['expired' => false, 'payment' => $lockedPayment];
            }

            if ($lockedReservation->status !== Reservation::STATUS_PENDING) {
                throw new BusinessRuleException(
                    "Konfirmasi tunai tidak dapat dilakukan untuk reservasi berstatus '{$lockedReservation->status}'.",
                    409
                );
            }

            if ($lockedPayment !== null && $lockedPayment->method !== Payment::METHOD_TUNAI) {
                throw new BusinessRuleException('Konfirmasi pengelola hanya berlaku untuk metode pembayaran tunai.', 422);
            }

            $payment = $lockedPayment ?? new Payment([
                'payment_code' => $this->generateUniquePaymentCode(),
                'reservation_id' => $lockedReservation->reservation_id,
                'method' => Payment::METHOD_TUNAI,
            ]);

            $payment->amount = $lockedReservation->total_price;
            $payment->status = Payment::STATUS_PAID;
            $payment->paid_at = Carbon::now();
            $payment->save();

            $lockedReservation->status = Reservation::STATUS_CONFIRMED;
            $lockedReservation->save();

            $this->statusService->recordLog(
                $lockedReservation,
                Reservation::STATUS_PENDING,
                Reservation::STATUS_CONFIRMED,
                $manager->user_id
            );

            return ['expired' => false, 'payment' => $payment];
        });

        if ($result['expired']) {
            throw new BusinessRuleException('Batas waktu pembayaran telah berakhir. Reservasi dibatalkan otomatis.', 409);
        }

        return $result['payment'];
    }

    /**
     * Simulate a full refund for a paid payment inside an active DB transaction.
     * Prevents double refunds.
     */
    public function refundPaidPayment(Payment $lockedPayment): Payment
    {
        if ($lockedPayment->status === Payment::STATUS_REFUNDED) {
            throw new BusinessRuleException('Pembayaran ini sudah pernah di-refund dan tidak dapat di-refund ulang.', 409);
        }

        if ($lockedPayment->status !== Payment::STATUS_PAID) {
            throw new BusinessRuleException('Hanya pembayaran berstatus paid yang dapat di-refund.', 409);
        }

        $lockedPayment->status = Payment::STATUS_REFUNDED;
        $lockedPayment->save();

        return $lockedPayment;
    }

    private function generateUniquePaymentCode(): string
    {
        do {
            $code = 'PAY-' . Carbon::now()->format('Ymd') . '-' . Str::upper(Str::random(6));
        } while (Payment::query()->where('payment_code', $code)->exists());

        return $code;
    }
}
