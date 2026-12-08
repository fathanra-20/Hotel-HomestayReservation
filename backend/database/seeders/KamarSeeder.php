<?php

namespace Database\Seeders;

use App\Models\Kamar;
use App\Models\TipeKamar;
use Illuminate\Database\Seeder;

class KamarSeeder extends Seeder
{
    /**
     * @return array<int, array<string, mixed>>
     */
    public static function data(): array
    {
        return [
            ['nomor_kamar' => 'HC-403', 'nama' => 'Rise Heritage Courtyard Suite', 'tipe' => 'Deluxe Suite', 'status' => 'Aktif'],
            ['nomor_kamar' => 'HC-402', 'nama' => 'Rise Heritage Courtyard Suite', 'tipe' => 'Deluxe Suite', 'status' => 'Aktif'],
            ['nomor_kamar' => 'HC-401', 'nama' => 'Rise Heritage Courtyard Suite', 'tipe' => 'Deluxe Suite', 'status' => 'Aktif'],
            ['nomor_kamar' => 'RP-301', 'nama' => 'Rise Royal Overwater Pool Villa', 'tipe' => 'Royal Penthouse', 'status' => 'Aktif'],
            ['nomor_kamar' => 'OH-202', 'nama' => 'Rise Deluxe Ocean Horizon Suite', 'tipe' => 'Oceanfront Suite', 'status' => 'Aktif'],
            ['nomor_kamar' => 'OH-201', 'nama' => 'Rise Deluxe Ocean Horizon Suite', 'tipe' => 'Oceanfront Suite', 'status' => 'Aktif'],
            ['nomor_kamar' => 'SV-101', 'nama' => 'Rise Executive Garden Villa & Sanctuary', 'tipe' => 'Private Villa', 'status' => 'Aktif'],
            ['nomor_kamar' => 'SV-102', 'nama' => 'Rise Executive Garden Villa & Sanctuary', 'tipe' => 'Private Villa', 'status' => 'Aktif'],
        ];
    }

    public function run(): void
    {
        $types = TipeKamar::query()->with('fasilitas')->get()->keyBy('nama');

        foreach (self::data() as $data) {
            $tipe = $types->get($data['tipe']);

            if (! $tipe) {
                continue;
            }

            $kamar = Kamar::query()->updateOrCreate(
                ['nomor_kamar' => $data['nomor_kamar']],
                [
                    'tipe_kamar_id' => $tipe->id,
                    'nama' => $data['nama'],
                    'status' => $data['status'],
                    'harga' => $tipe->harga_dasar,
                    'foto' => '/images/kamar/'.strtolower($data['nomor_kamar']).'.jpg',
                ],
            );

            $kamar->fasilitas()->sync($tipe->fasilitas->pluck('id')->all());
        }
    }
}
