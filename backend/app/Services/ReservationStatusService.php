<?php

namespace App\Services;

use App\Models\Reservation;
use App\Models\ReservationStatusLog;
use Carbon\Carbon;

class ReservationStatusService
{
    /**
     * Record a reservation status transition atomically inside the active transaction.
     */
    public function recordLog(
        Reservation $reservation,
        ?string $oldStatus,
        string $newStatus,
        ?int $changedBy,
    ): ReservationStatusLog {
        return ReservationStatusLog::create([
            'reservation_id' => $reservation->reservation_id,
            'old_status' => $oldStatus,
            'new_status' => $newStatus,
            'changed_by' => $changedBy,
            'changed_at' => Carbon::now(),
        ]);
    }

    /**
     * Cancel a locked pending reservation if its payment deadline has passed.
     * Caller must invoke this inside a DB::transaction() with lockForUpdate() held.
     */
    public function expireIfPastDeadline(Reservation $lockedReservation): bool
    {
        if (
            $lockedReservation->status !== Reservation::STATUS_PENDING
            || $lockedReservation->payment_deadline === null
            || $lockedReservation->payment_deadline->gt(Carbon::now())
        ) {
            return false;
        }

        $lockedReservation->status = Reservation::STATUS_CANCELLED;
        $lockedReservation->save();

        $this->recordLog(
            $lockedReservation,
            Reservation::STATUS_PENDING,
            Reservation::STATUS_CANCELLED,
            null
        );

        return true;
    }
}
