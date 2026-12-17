<?php

namespace App\Services;

use App\Models\Payment;
use App\Models\Reservation;
use App\Models\ReservationStatusLog;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;
use Illuminate\Support\Facades\Log;

class MidtransPaymentSync
{
    /**
     * Apply a status received from Midtrans after the caller has verified its source.
     * Locks are always acquired reservation-first, then payment, matching reservation cancellation.
     *
     * @return array{payment: Payment, reservation: Reservation, late_settlement: bool}|null
     */
    public function apply(string $orderId, ?string $transactionStatus, ?string $fraudStatus, ?string $grossAmount): ?array
    {
        $candidate = Payment::query()
            ->where('gateway', 'midtrans')
            ->where(function ($query) use ($orderId) {
                $query->where('midtrans_order_id', $orderId)
                    ->orWhere('payment_code', $orderId);
            })
            ->first();

        if (! $candidate) {
            return null;
        }

        $result = DB::transaction(function () use ($candidate, $orderId, $transactionStatus, $fraudStatus, $grossAmount) {
            $reservation = Reservation::whereKey($candidate->reservation_id)
                ->lockForUpdate()
                ->first();
            $payment = Payment::whereKey($candidate->payment_id)
                ->lockForUpdate()
                ->first();

            if (! $reservation || ! $payment
                || $payment->gateway !== 'midtrans'
                || $payment->payment_code !== $orderId
                || ($payment->midtrans_order_id !== null && $payment->midtrans_order_id !== $orderId)) {
                return null;
            }

            if ($grossAmount === null || ! is_numeric($grossAmount)
                || (int) round((float) $grossAmount) !== (int) round((float) $payment->amount)) {
                throw new InvalidArgumentException('Nominal notifikasi Midtrans tidak cocok dengan payment lokal.');
            }

            $status = strtolower((string) $transactionStatus);
            if ($status === '') {
                return [
                    'payment' => $payment,
                    'reservation' => $reservation,
                    'late_settlement' => false,
                ];
            }

            $accepted = in_array($status, ['settlement', 'capture'], true)
                && ($fraudStatus === null || strtolower($fraudStatus) === 'accept');

            if ($accepted) {
                if (in_array($payment->status, ['paid', 'refunded'], true)) {
                    return [
                        'payment' => $payment,
                        'reservation' => $reservation,
                        'late_settlement' => false,
                    ];
                }

                $lateSettlement = $reservation->status !== 'pending';
                $payment->status = 'paid';
                $payment->gateway_status = $status;
                $payment->paid_at = now();
                $payment->save();

                if ($reservation->status === 'pending') {
                    $oldStatus = $reservation->status;
                    $reservation->status = 'confirmed';
                    $reservation->save();
                    $this->logStatus($reservation, $oldStatus, 'confirmed');
                }

                return [
                    'payment' => $payment,
                    'reservation' => $reservation,
                    'late_settlement' => $lateSettlement,
                ];
            }

            $terminalStatus = match ($status) {
                'deny', 'failure' => 'failed',
                'cancel' => 'cancelled',
                'expire' => 'expired',
                default => null,
            };

            if ($terminalStatus !== null && $payment->status === 'pending') {
                $payment->status = $terminalStatus;
                $payment->gateway_status = $status;
                $payment->save();

                if ($reservation->status === 'pending') {
                    $oldStatus = $reservation->status;
                    $reservation->status = 'cancelled';
                    $reservation->save();
                    $this->logStatus($reservation, $oldStatus, 'cancelled');
                }
            } elseif ($payment->status === 'pending' && $payment->gateway_status !== $status) {
                // Pending, authorize, capture/challenge, and unknown non-terminal events
                // never confirm or cancel a reservation.
                $payment->gateway_status = $status;
                $payment->save();
            }

            return [
                'payment' => $payment,
                'reservation' => $reservation,
                'late_settlement' => false,
            ];
        }, 3);

        if ($result && $result['late_settlement']) {
            Log::critical('Midtrans settled a payment after its reservation was no longer pending; manual refund/reconciliation is required.', [
                'payment_id' => $result['payment']->payment_id,
                'reservation_id' => $result['reservation']->reservation_id,
                'order_id' => $orderId,
            ]);
        }

        return $result;
    }

    private function logStatus(Reservation $reservation, ?string $oldStatus, string $newStatus): void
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
