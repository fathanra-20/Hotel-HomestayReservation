<?php

namespace App\Services;

use App\Mail\ReservationMail;
use App\Models\Reservation;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

class ReservationNotifier
{
    public function reservationCreated(Reservation $reservation): void
    {
        $this->send($reservation, 'created');
    }

    public function paymentConfirmed(Reservation $reservation): void
    {
        $this->send($reservation, 'paid');
    }

    public function reservationCancelled(Reservation $reservation): void
    {
        $this->send($reservation, 'cancelled');
    }

    private function send(Reservation $reservation, string $kind): void
    {
        try {
            $reservation->loadMissing(['user', 'room.roomType', 'payment']);
            $email = $reservation->user?->email;

            if (! $email) {
                return;
            }

            Mail::to($email)->send(new ReservationMail($reservation, $kind));
        } catch (Throwable $exception) {
            Log::error('Gagal mengirim email notifikasi reservasi.', [
                'reservation_id' => $reservation->reservation_id,
                'kind' => $kind,
                'error' => $exception->getMessage(),
            ]);
        }
    }
}
