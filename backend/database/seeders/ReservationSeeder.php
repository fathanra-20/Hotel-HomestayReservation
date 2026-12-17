<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ReservationSeeder extends Seeder
{
    public function run(): void
    {
        $customerEmail = env('SEED_CUSTOMER_EMAIL');
        $userId = $customerEmail
            ? DB::table('users')->where('email', $customerEmail)->value('user_id')
            : null;

        $roomId = DB::table('rooms')
            ->where('room_number', 'HC-403')
            ->value('room_id');

        if (! $userId || ! $roomId) {
            return;
        }

        $exists = DB::table('reservations')
            ->where('booking_code', 'BK-TEST-001')
            ->exists();

        if ($exists) {
            return;
        }

        DB::table('reservations')->insert([
            'booking_code' => 'BK-TEST-001',
            'user_id' => $userId,
            'room_id' => $roomId,
            'check_in' => '2026-12-20',
            'check_out' => '2026-12-22',
            'total_nights' => 2,
            'guest_count' => 2,
            'price_per_night' => 1450000,
            'total_price' => 2900000,
            'status' => 'pending',
            'payment_deadline' => '2026-12-19 23:59:59',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
