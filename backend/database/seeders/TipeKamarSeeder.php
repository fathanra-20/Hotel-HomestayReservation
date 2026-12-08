<?php

namespace Database\Seeders;

use App\Models\Fasilitas;
use App\Models\TipeKamar;
use Illuminate\Database\Seeder;

class TipeKamarSeeder extends Seeder
{
    /**
     * Facility names grouped per room type, mirroring the frontend demo data.
     *
     * @return array<int, array<string, mixed>>
     */
    public static function data(): array
    {
        return [
            [
                'nama' => 'Deluxe Suite',
                'harga_dasar' => 1450000,
                'kapasitas' => 2,
                'deskripsi' => 'Suasana intim dengan pelataran travertine klasik, rain shower marmer, seduhan teh herbal Nusantara, dan balkon tenang.',
                'gambar' => '/images/tipe-kamar/deluxe_suite.jpg',
                'fasilitas' => ['Bathtub Marmer Travertine', 'Sarapan Artisanal', 'Espresso & Tea', 'Audio Ambient', 'Wi-Fi'],
            ],
            [
                'nama' => 'Royal Penthouse',
                'harga_dasar' => 3850000,
                'kapasitas' => 4,
                'deskripsi' => 'Puncak kemewahan Rise Sanctuary dengan infinity plunge pool privat melayang di atas laguna, akses lounge VIP, dan pelayan pribadi.',
                'gambar' => '/images/tipe-kamar/royal_penthouse.jpg',
                'fasilitas' => ['Private Pool', 'Butler Privat', 'Ocean View', 'Bathtub Marmer Travertine', 'Sarapan Artisanal', 'Audio Ambient', 'Wi-Fi'],
            ],
            [
                'nama' => 'Oceanfront Suite',
                'harga_dasar' => 1980000,
                'kapasitas' => 2,
                'deskripsi' => 'Balkon tinggi membentang dengan pemandangan cakrawala laut lepas, jacuzzi privat, dan aroma diffuser cendana.',
                'gambar' => '/images/tipe-kamar/oceanfront_suite.jpg',
                'fasilitas' => ['Ocean View', 'Bathtub Marmer Travertine', 'Sarapan Artisanal', 'Espresso & Tea', 'Audio Ambient', 'Wi-Fi'],
            ],
            [
                'nama' => 'Private Villa',
                'harga_dasar' => 2450000,
                'kapasitas' => 3,
                'deskripsi' => 'Villa taman tropis privat dengan kolam refleksi air hangat, paviliun terbuka, dan layanan butler pribadi 24 jam.',
                'gambar' => '/images/tipe-kamar/private_villa.jpg',
                'fasilitas' => ['Wi-Fi', 'Audio Ambient', 'Espresso & Tea', 'Sarapan Artisanal', 'Bathtub Marmer Travertine', 'Butler Privat', 'Kolam Refleksi Privat'],
            ],
        ];
    }

    public function run(): void
    {
        foreach (self::data() as $data) {
            $facilityNames = $data['fasilitas'];
            unset($data['fasilitas']);

            $tipe = TipeKamar::query()->updateOrCreate(['nama' => $data['nama']], $data);

            $facilityIds = Fasilitas::query()
                ->whereIn('nama', $facilityNames)
                ->pluck('id')
                ->all();

            $tipe->fasilitas()->sync($facilityIds);
        }
    }
}
