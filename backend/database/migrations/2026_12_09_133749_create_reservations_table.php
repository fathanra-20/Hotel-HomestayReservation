
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reservations', function (Blueprint $table) {
            $table->id('reservation_id');

            $table->string('booking_code', 30)->unique();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('room_id');

            $table->date('check_in');
            $table->date('check_out');
            $table->unsignedInteger('total_nights');
            $table->unsignedInteger('guest_count');

            $table->decimal('price_per_night', 12, 2);
            $table->decimal('total_price', 12, 2);

            $table->enum('status', [
                'pending',
                'confirmed',
                'checked_in',
                'completed',
                'cancelled',
            ])->default('pending');

            $table->dateTime('payment_deadline')->nullable();
            $table->timestamps();

            $table->index(
                ['room_id', 'check_in', 'check_out'],
                'idx_reservations_room_dates'
            );

            $table->index('user_id', 'idx_reservations_user');

            $table->foreign('user_id', 'fk_reservations_user')
                ->references('user_id')
                ->on('users')
                ->onUpdate('cascade');

            $table->foreign('room_id', 'fk_reservations_room')
                ->references('room_id')
                ->on('rooms')
                ->onUpdate('cascade');
        });

        DB::statement("
            ALTER TABLE reservations
            ADD CONSTRAINT chk_reservations_dates
            CHECK (check_out > check_in)
        ");

        DB::statement("
            ALTER TABLE reservations
            ADD CONSTRAINT chk_reservations_nights
            CHECK (total_nights > 0)
        ");

        DB::statement("
            ALTER TABLE reservations
            ADD CONSTRAINT chk_reservations_guests
            CHECK (guest_count > 0)
        ");

        DB::statement("
            ALTER TABLE reservations
            ADD CONSTRAINT chk_reservations_prices
            CHECK (price_per_night >= 0 AND total_price >= 0)
        ");
    }

    public function down(): void
    {
        Schema::dropIfExists('reservations');
    }
};
