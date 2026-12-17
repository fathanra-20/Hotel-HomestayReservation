<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RoomTypeFacilitySeeder extends Seeder
{
    public function run(): void
    {
        $relations = [
            'Deluxe Suite' => [
                'Bathtub Marmer Travertine',
                'Sarapan Artisanal',
                'Espresso & Tea',
                'Audio Ambient',
                'Wi-Fi',
            ],
            'Royal Penthouse' => [
                'Private Pool',
                'Butler Privat',
                'Ocean View',
                'Bathtub Marmer Travertine',
                'Sarapan Artisanal',
                'Audio Ambient',
                'Wi-Fi',
            ],
            'Oceanfront Suite' => [
                'Ocean View',
                'Bathtub Marmer Travertine',
                'Sarapan Artisanal',
                'Espresso & Tea',
                'Audio Ambient',
                'Wi-Fi',
            ],
            'Private Villa' => [
                'Wi-Fi',
                'Audio Ambient',
                'Espresso & Tea',
                'Sarapan Artisanal',
                'Bathtub Marmer Travertine',
                'Butler Privat',
                'Kolam Refleksi Privat',
            ],
        ];

        foreach ($relations as $roomTypeName => $facilityNames) {
            $roomTypeId = DB::table('room_types')
                ->where('name', $roomTypeName)
                ->value('room_type_id');

            if (! $roomTypeId) {
                continue;
            }

            foreach ($facilityNames as $facilityName) {
                $facilityId = DB::table('facilities')
                    ->where('name', $facilityName)
                    ->value('facility_id');

                if (! $facilityId) {
                    continue;
                }

                DB::table('room_type_facilities')->insertOrIgnore([
                    'room_type_id' => $roomTypeId,
                    'facility_id' => $facilityId,
                ]);
            }
        }
    }
}