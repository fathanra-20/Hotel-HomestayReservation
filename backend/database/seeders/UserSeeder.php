<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $accounts = [
            [
                'name' => env('ADMIN_NAME', 'Administrator'),
                'email' => env('ADMIN_EMAIL', 'admin@example.com'),
                'password' => env('ADMIN_PASSWORD', 'password'),
                'role' => User::ROLE_ADMIN,
                'phone' => '+62 811-0000-0001',
            ],
            [
                'name' => env('RECEPTIONIST_NAME', 'Resepsionis'),
                'email' => env('RECEPTIONIST_EMAIL', 'receptionist@example.com'),
                'password' => env('RECEPTIONIST_PASSWORD', 'password'),
                'role' => User::ROLE_RECEPTIONIST,
                'phone' => '+62 811-0000-0002',
            ],
            [
                'name' => env('CUSTOMER_NAME', 'Tamu Demo'),
                'email' => env('CUSTOMER_EMAIL', 'customer@example.com'),
                'password' => env('CUSTOMER_PASSWORD', 'password'),
                'role' => User::ROLE_CUSTOMER,
                'phone' => '+62 811-0000-0003',
            ],
        ];

        foreach ($accounts as $account) {
            User::query()->updateOrCreate(
                ['email' => $account['email']],
                [
                    'name' => $account['name'],
                    'phone' => $account['phone'],
                    'password' => Hash::make($account['password']),
                    'role' => $account['role'],
                ],
            );
        }
    }
}
