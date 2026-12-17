<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            RoomTypeSeeder::class,
            FacilitySeeder::class,
            RoomSeeder::class,
            RoomTypeFacilitySeeder::class,
            VoucherSeeder::class,
        ]);

        if (app()->environment(['local', 'testing'])) {
            $this->call([
                ReservationSeeder::class,
                PaymentSeeder::class,
                ReservationStatusLogSeeder::class,
            ]);
        }
    }
}
