<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kamar', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tipe_kamar_id')
                ->constrained('tipe_kamar')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->string('nomor_kamar', 20)->unique();
            $table->string('nama', 100);
            $table->enum('status', ['Aktif', 'Maintenance'])->default('Aktif')->index();
            $table->decimal('harga', 12, 2)->nullable();
            $table->text('foto')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kamar');
    }
};
