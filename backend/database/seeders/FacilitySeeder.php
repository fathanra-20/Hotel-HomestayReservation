<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class FacilitySeeder extends Seeder
{
    public function run(): void
    {
        $facilities = [
            ['name' => 'Private Pool', 'icon' => 'pool'],
            ['name' => 'Ocean View', 'icon' => 'ocean-view'],
            ['name' => 'Wi-Fi', 'icon' => 'wifi'],
            ['name' => 'Audio Ambient', 'icon' => 'audio'],
            ['name' => 'Espresso & Tea', 'icon' => 'coffee'],
            ['name' => 'Sarapan Artisanal', 'icon' => 'breakfast'],
            ['name' => 'Bathtub Marmer Travertine', 'icon' => 'bathtub'],
            ['name' => 'Butler Privat', 'icon' => 'butler'],
            ['name' => 'Kolam Refleksi Privat', 'icon' => 'pool'],
        ];

        foreach ($facilities as $facility) {
            DB::table('facilities')->updateOrInsert(
                ['name' => $facility['name']],
                array_merge($facility, [
                    'updated_at' => now(),
                ])
            );
        }
    }
}