<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $isProduction = app()->environment('production');

        $accounts = [
            [
                'role' => 'pengelola',
                'name' => env('SEED_ADMIN_NAME', 'Admin Hotel'),
                'email' => env('SEED_ADMIN_EMAIL'),
                'password' => env('SEED_ADMIN_PASSWORD'),
                'phone' => env('SEED_ADMIN_PHONE', '081234567801'),
            ],
        ];

        if (! $isProduction) {
            $accounts[] = [
                'role' => 'pelanggan',
                'name' => env('SEED_CUSTOMER_NAME', 'Pelanggan Contoh'),
                'email' => env('SEED_CUSTOMER_EMAIL'),
                'password' => env('SEED_CUSTOMER_PASSWORD'),
                'phone' => env('SEED_CUSTOMER_PHONE', '081234567803'),
            ];
        }

        foreach ($accounts as $account) {
            if (! $account['email'] || ! $account['password']) {
                $this->command?->warn("Lewati seed {$account['role']}: env email/password belum diisi.");

                continue;
            }

            if ($isProduction && $account['role'] === 'pengelola' && strlen($account['password']) < 12) {
                $this->command?->warn('Lewati seed pengelola: SEED_ADMIN_PASSWORD harus minimal 12 karakter di produksi.');

                continue;
            }

            DB::table('users')->updateOrInsert(
                ['email' => $account['email']],
                [
                    'name' => $account['name'],
                    'role' => $account['role'],
                    'phone' => $account['phone'],
                    'password' => Hash::make($account['password']),
                    'updated_at' => now(),
                ]
            );
        }
    }
}
