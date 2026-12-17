<?php

namespace App\Services;

use App\Models\Payment;
use App\Models\Reservation;
use App\Models\ReservationStatusLog;

class MidtransPaymentSync
{
    public function apply(Payment $payment, ?string $transactionStatus, ?string $fraudStatus = null): void
    {
        if ($payment->status !== 'pending') {
            return;
        }

        $success = in_array($transactionStatus, ['settlement', 'capture'], true)
            && ($fraudStatus === null || $fraudStatus === 'accept');

        if ($success) {
            $payment->status = 'paid';
            $payment->paid_at = now();
            $payment->save();

            $reservation = $payment->reservation;

            if ($reservation && $reservation->status === 'pending') {
                $old = $reservation->status;
                $reservation->status = 'confirmed';
                $reservation->save();
                $this->log($reservation, $old, 'confirmed');
            }
        } elseif (in_array($transactionStatus, ['deny', 'cancel', 'expire', 'failure'], true)) {
            $payment->status = 'cancelled';
            $payment->save();
        }
    }

    private function log(Reservation $reservation, ?string $oldStatus, string $newStatus): void
    {
        ReservationStatusLog::create([
            'reservation_id' => $reservation->reservation_id,
            'old_status' => $oldStatus,
            'new_status' => $newStatus,
            'changed_by' => null,
            'changed_at' => now(),
        ]);
    }
}
