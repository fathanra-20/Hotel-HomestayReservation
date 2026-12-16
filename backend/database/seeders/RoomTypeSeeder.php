<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RoomTypeSeeder extends Seeder
{
    public function run(): void
    {
        $roomTypes = [
            [
                'name' => 'Deluxe Suite',
                'description' => 'Suasana intim dengan pelataran travertine klasik, rain shower marmer, seduhan teh herbal Nusantara, dan balkon tenang.',
                'price' => 1450000,
                'capacity' => 2,
                'image' => '/images/tipe-kamar/deluxe_suite.jpg',
            ],
            [
                'name' => 'Royal Penthouse',
                'description' => 'Puncak kemewahan Rise Sanctuary dengan infinity plunge pool privat melayang di atas laguna, akses lounge VIP, dan pelayan pribadi.',
                'price' => 3850000,
                'capacity' => 4,
                'image' => '/images/tipe-kamar/royal_penthouse.jpg',
            ],
            [
                'name' => 'Oceanfront Suite',
                'description' => 'Balkon tinggi membentang dengan pemandangan cakrawala laut lepas, jacuzzi privat, dan aroma diffuser cendana.',
                'price' => 1980000,
                'capacity' => 2,
                'image' => '/images/tipe-kamar/oceanfront_suite.jpg',
            ],
            [
                'name' => 'Private Villa',
                'description' => 'Villa taman tropis privat dengan kolam refleksi air hangat, paviliun terbuka, dan layanan butler pribadi 24 jam.',
                'price' => 2450000,
                'capacity' => 3,
                'image' => '/images/tipe-kamar/private_villa.jpg',
            ],
        ];

        foreach ($roomTypes as $roomType) {
            DB::table('room_types')->updateOrInsert(
                ['name' => $roomType['name']],
                array_merge($roomType, [
                    'updated_at' => now(),
                ])
            );
        }
    }
}