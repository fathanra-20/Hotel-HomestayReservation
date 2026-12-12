<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RoomSeeder extends Seeder
{
    public function run(): void
    {
        $rooms = [
            ['room_number' => 'HC-403', 'name' => 'Rise Heritage Courtyard Suite', 'type' => 'Deluxe Suite'],
            ['room_number' => 'HC-402', 'name' => 'Rise Heritage Courtyard Suite', 'type' => 'Deluxe Suite'],
            ['room_number' => 'HC-401', 'name' => 'Rise Heritage Courtyard Suite', 'type' => 'Deluxe Suite'],
            ['room_number' => 'RP-301', 'name' => 'Rise Royal Overwater Pool Villa', 'type' => 'Royal Penthouse'],
            ['room_number' => 'OH-202', 'name' => 'Rise Deluxe Ocean Horizon Suite', 'type' => 'Oceanfront Suite'],
            ['room_number' => 'OH-201', 'name' => 'Rise Deluxe Ocean Horizon Suite', 'type' => 'Oceanfront Suite'],
            ['room_number' => 'SV-101', 'name' => 'Rise Executive Garden Villa & Sanctuary', 'type' => 'Private Villa'],
            ['room_number' => 'SV-102', 'name' => 'Rise Executive Garden Villa & Sanctuary', 'type' => 'Private Villa'],
        ];

        foreach ($rooms as $room) {
            $roomTypeId = DB::table('room_types')
                ->where('name', $room['type'])
                ->value('room_type_id');

            if (! $roomTypeId) {
                continue;
            }

            DB::table('rooms')->updateOrInsert(
                ['room_number' => $room['room_number']],
                [
                    'room_type_id' => $roomTypeId,
                    'name' => $room['name'],
                    'status' => 'Aktif',
                    'updated_at' => now(),
                ]
            );
        }
    }
}