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
            $table->string('gateway_status', 32)->nullable()->after('gateway');
            $table->unique('midtrans_order_id', 'payments_midtrans_order_id_unique');
        });

        DB::statement("ALTER TABLE payments MODIFY status ENUM('paid','pending','refunded','cancelled','failed','expired') NOT NULL DEFAULT 'pending'");
    }

    public function down(): void
    {
        DB::table('payments')
            ->whereIn('status', ['failed', 'expired'])
            ->update(['status' => 'cancelled']);

        DB::statement("ALTER TABLE payments MODIFY status ENUM('paid','pending','refunded','cancelled') NOT NULL DEFAULT 'pending'");

        Schema::table('payments', function (Blueprint $table) {
            $table->dropUnique('payments_midtrans_order_id_unique');
            $table->dropColumn('gateway_status');
        });
    }
};
