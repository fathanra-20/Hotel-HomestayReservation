<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class VoucherSeeder extends Seeder
{
    public function run(): void
    {
        $vouchers = [
            [
                'code' => 'RISESANCTUARY',
                'name' => 'Privilese Sanctuari',
                'description' => 'Potongan langsung untuk retret tenang di Rise Sanctuary.',
                'discount_type' => 'fixed',
                'discount_value' => 350000,
                'max_discount' => null,
                'min_transaction' => 1000000,
                'starts_at' => '2026-01-01 00:00:00',
                'expires_at' => '2027-12-31 23:59:59',
                'quota' => 100,
                'used_count' => 0,
                'terms' => "Berlaku untuk semua tipe kamar.\nMinimal transaksi Rp1.000.000 sebelum pajak.\nTidak dapat digabung dengan voucher lain.\nBerlaku hingga 31 Desember 2027.",
                'is_active' => true,
            ],
            [
                'code' => 'RISELUXURY',
                'name' => 'Kemewahan Horizon',
                'description' => 'Diskon 25% untuk pengalaman menginap bernuansa samudra.',
                'discount_type' => 'percent',
                'discount_value' => 25,
                'max_discount' => 750000,
                'min_transaction' => 2000000,
                'starts_at' => '2026-01-01 00:00:00',
                'expires_at' => '2027-12-31 23:59:59',
                'quota' => 50,
                'used_count' => 0,
                'terms' => "Berlaku untuk semua tipe kamar.\nMinimal transaksi Rp2.000.000 sebelum pajak.\nDiskon maksimal Rp750.000.\nTidak dapat digabung dengan voucher lain.",
                'is_active' => true,
            ],
            [
                'code' => 'WEEKENDGETAWAY',
                'name' => 'Akhir Pekan Suaka',
                'description' => 'Voucher akhir pekan yang telah berakhir masa berlakunya.',
                'discount_type' => 'fixed',
                'discount_value' => 200000,
                'max_discount' => null,
                'min_transaction' => 500000,
                'starts_at' => '2026-01-01 00:00:00',
                'expires_at' => '2026-11-30 23:59:59',
                'quota' => 100,
                'used_count' => 0,
                'terms' => "Berlaku untuk semua tipe kamar.\nMinimal transaksi Rp500.000 sebelum pajak.\nBerlaku hingga 30 November 2026.",
                'is_active' => true,
            ],
            [
                'code' => 'SUMMERQUOTA',
                'name' => 'Musim Panas Terbatas',
                'description' => 'Voucher dengan kuota yang telah habis.',
                'discount_type' => 'fixed',
                'discount_value' => 100000,
                'max_discount' => null,
                'min_transaction' => 0,
                'starts_at' => '2026-01-01 00:00:00',
                'expires_at' => '2027-12-31 23:59:59',
                'quota' => 10,
                'used_count' => 10,
                'terms' => "Berlaku untuk semua tipe kamar.\nKuota terbatas 10 penggunaan.",
                'is_active' => true,
            ],
        ];

        foreach ($vouchers as $voucher) {
            DB::table('vouchers')->updateOrInsert(
                ['code' => $voucher['code']],
                $voucher + [
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
        }
    }
}
