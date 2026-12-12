
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rooms', function (Blueprint $table) {
            $table->id('room_id');

            $table->unsignedBigInteger('room_type_id');
            $table->string('room_number', 20)->unique();
            $table->string('name', 100);
            $table->enum('status', ['Aktif', 'Maintenance'])
                ->default('Aktif');

            $table->timestamps();

            $table->foreign('room_type_id', 'fk_rooms_room_type')
                ->references('room_type_id')
                ->on('room_types')
                ->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rooms');
    }
};
