<?php

namespace App\Services;

use App\Mail\ReservationMail;
use App\Models\Reservation;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

class ReservationNotifier
{
    public function reservationCheckedIn(Reservation $reservation): void
    {
        $this->send($reservation, 'checkin');
    }

    public function reservationCompleted(Reservation $reservation): void
    {
        $this->send($reservation, 'checkout');
    }

    private function send(Reservation $reservation, string $kind): void
    {
        try {
            $reservation->loadMissing(['user', 'room.roomType', 'payment']);

            $email = $reservation->user?->email;

            if (! $email) {
                return;
            }

            Mail::to($email)->queue(new ReservationMail($reservation, $kind));
        } catch (Throwable $exception) {
            Log::error('Gagal mengirim email notifikasi reservasi.', [
                'reservation_id' => $reservation->reservation_id,
                'kind' => $kind,
                'error' => $exception->getMessage(),
            ]);
        }
    }
}
