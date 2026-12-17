<?php

namespace App\Http\Controllers;

use App\Mail\ReservationMail;
use App\Models\Payment;
use App\Models\Reservation;
use App\Models\Room;
use App\Models\RoomType;
use App\Models\User;
use Carbon\Carbon;

class EmailPreviewController extends Controller
{
    public function show(string $jenis)
    {
        abort_unless(app()->environment('local'), 404);

        $kind = match ($jenis) {
            'pembayaran' => 'paid',
            'pembatalan' => 'cancelled',
            default => 'created',
        };

        $reservation = $this->sampleReservation($kind);

        return (new ReservationMail($reservation, $kind))->render();
    }

    private function sampleReservation(string $kind): Reservation
    {
        $user = new User([
            'name' => 'Aditya Pratama',
            'email' => 'aditya.pratama@example.com',
        ]);

        $roomType = new RoomType([
            'name' => 'Rise Executive Garden Villa & Sanctuary',
            'price' => 2450000,
            'capacity' => 3,
        ]);

        $room = new Room([
            'room_number' => 'SV-101',
            'name' => 'Sanctuary Villa 101',
            'status' => 'Aktif',
        ]);
        $room->setRelation('roomType', $roomType);

        $status = match ($kind) {
            'paid' => 'confirmed',
            'cancelled' => 'cancelled',
            default => 'pending',
        };

        $payment = new Payment([
            'payment_code' => 'PAY-20261217-ABC123',
            'method' => 'transfer',
            'amount' => 7808500,
            'status' => match ($kind) {
                'paid' => 'paid',
                'cancelled' => 'refunded',
                default => 'pending',
            },
            'paid_at' => $kind === 'paid' ? now() : null,
        ]);

        $reservation = new Reservation([
            'booking_code' => 'BK-20261217-XYZ789',
            'user_id' => 1,
            'room_id' => 1,
            'check_in' => Carbon::parse('2026-12-17'),
            'check_out' => Carbon::parse('2026-12-20'),
            'total_nights' => 3,
            'guest_count' => 2,
            'price_per_night' => 2450000,
            'total_price' => 7808500,
            'voucher_code' => 'RISESANCTUARY',
            'discount_amount' => 350000,
            'status' => $status,
            'payment_deadline' => Carbon::parse('2026-12-17 14:00:00'),
        ]);
        $reservation->setAttribute('reservation_id', 999001);
        $reservation->setRelation('user', $user);
        $reservation->setRelation('room', $room);
        $reservation->setRelation('payment', $payment);

        return $reservation;
    }
}
