<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PaymentSeeder extends Seeder
{
    public function run(): void
    {
        $reservationId = DB::table('reservations')
            ->where('booking_code', 'BK-TEST-001')
            ->value('reservation_id');

        if (! $reservationId) {
            return;
        }

        DB::table('payments')->updateOrInsert(
            ['payment_code' => 'PAY-TEST-001'],
            [
                'reservation_id' => $reservationId,
                'method' => 'Transfer Bank',
                'amount' => 2900000,
                'status' => 'pending',
                'paid_at' => null,
                'updated_at' => now(),
            ]
        );
    }
}