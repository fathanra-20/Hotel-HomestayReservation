<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fasilitas_kamar', function (Blueprint $table) {
            $table->foreignId('kamar_id')
                ->constrained('kamar')
                ->cascadeOnUpdate()
                ->cascadeOnDelete();
            $table->foreignId('fasilitas_id')
                ->constrained('fasilitas')
                ->cascadeOnUpdate()
                ->cascadeOnDelete();
            $table->primary(['kamar_id', 'fasilitas_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fasilitas_kamar');
    }
};
