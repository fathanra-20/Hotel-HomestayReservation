<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ReservationStatusLogSeeder extends Seeder
{
    public function run(): void
    {
        $reservationId = DB::table('reservations')
            ->where('booking_code', 'BK-TEST-001')
            ->value('reservation_id');

        if (! $reservationId) {
            return;
        }

        $exists = DB::table('reservation_status_logs')
            ->where('reservation_id', $reservationId)
            ->whereNull('old_status')
            ->where('new_status', 'pending')
            ->exists();

        if ($exists) {
            return;
        }

        DB::table('reservation_status_logs')->insert([
            'reservation_id' => $reservationId,
            'old_status' => null,
            'new_status' => 'pending',
            'changed_by' => null,
            'changed_at' => now(),
        ]);
    }
}