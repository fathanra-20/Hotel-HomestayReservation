<?php

namespace Database\Seeders;

use App\Models\Fasilitas;
use Illuminate\Database\Seeder;

class FasilitasSeeder extends Seeder
{
    public function run(): void
    {
        $facilities = [
            ['nama' => 'Private Pool', 'ikon' => 'pool'],
            ['nama' => 'Ocean View', 'ikon' => 'ocean-view'],
            ['nama' => 'Wi-Fi', 'ikon' => 'wifi'],
            ['nama' => 'Audio Ambient', 'ikon' => 'audio'],
            ['nama' => 'Espresso & Tea', 'ikon' => 'coffee'],
            ['nama' => 'Sarapan Artisanal', 'ikon' => 'breakfast'],
            ['nama' => 'Bathtub Marmer Travertine', 'ikon' => 'bathtub'],
            ['nama' => 'Butler Privat', 'ikon' => 'butler'],
            ['nama' => 'Kolam Refleksi Privat', 'ikon' => 'pool'],
        ];

        foreach ($facilities as $facility) {
            Fasilitas::query()->updateOrCreate(['nama' => $facility['nama']], $facility);
        }
    }
}
