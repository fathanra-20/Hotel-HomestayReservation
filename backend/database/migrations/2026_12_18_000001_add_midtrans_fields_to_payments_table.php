<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->string('gateway', 20)->default('simulated');
            $table->text('snap_token')->nullable();
            $table->string('midtrans_order_id', 100)->nullable();
            $table->text('redirect_url')->nullable();
        });

        DB::statement("ALTER TABLE payments MODIFY status ENUM('paid','pending','refunded','cancelled') NOT NULL DEFAULT 'pending'");
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropColumn(['gateway', 'snap_token', 'midtrans_order_id', 'redirect_url']);
        });

        DB::statement("ALTER TABLE payments MODIFY status ENUM('paid','pending','refunded') NOT NULL DEFAULT 'pending'");
    }
};
