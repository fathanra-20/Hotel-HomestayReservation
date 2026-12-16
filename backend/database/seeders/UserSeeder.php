<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            [
                'name' => 'Admin Hotel',
                'email' => 'admin@hotel.test',
                'password' => Hash::make('password'),
                'role' => 'pengelola',
                'phone' => '081234567801',
            ],
            [
                'name' => 'Resepsionis Hotel',
                'email' => 'resepsionis@hotel.test',
                'password' => Hash::make('password'),
                'role' => 'pengelola',
                'phone' => '081234567802',
            ],
            [
                'name' => 'Pelanggan Satu',
                'email' => 'pelanggan1@hotel.test',
                'password' => Hash::make('password'),
                'role' => 'pelanggan',
                'phone' => '081234567803',
            ],
            [
                'name' => 'Pelanggan Dua',
                'email' => 'pelanggan2@hotel.test',
                'password' => Hash::make('password'),
                'role' => 'pelanggan',
                'phone' => '081234567804',
            ],
        ];

        foreach ($users as $user) {
            DB::table('users')->updateOrInsert(
                ['email' => $user['email']],
                [
                    'name' => $user['name'],
                    'role' => $user['role'],
                    'phone' => $user['phone'],
                    'password' => $user['password'],
                ]
            );
        }
    }
}