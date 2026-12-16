
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('room_types', function (Blueprint $table) {
            $table->id('room_type_id');
            $table->string('name', 100)->unique('uq_room_types_name');
            $table->text('description')->nullable();
            $table->decimal('price', 12, 2);
            $table->unsignedInteger('capacity');
            $table->string('image', 255)->nullable();
            $table->timestamps();

            $table->check('price >= 0', 'chk_room_types_price');
            $table->check('capacity > 0', 'chk_room_types_capacity');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('room_types');
    }
};
