
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('room_type_facilities', function (Blueprint $table) {
            $table->id('room_type_facility_id');

            $table->unsignedBigInteger('room_type_id');
            $table->unsignedBigInteger('facility_id');

            $table->unique(
                ['room_type_id', 'facility_id'],
                'uq_room_type_facility'
            );

            $table->foreign('room_type_id', 'fk_rtf_room_type')
                ->references('room_type_id')
                ->on('room_types')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            $table->foreign('facility_id', 'fk_rtf_facility')
                ->references('facility_id')
                ->on('facilities')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('room_type_facilities');
    }
};
