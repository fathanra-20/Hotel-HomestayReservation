<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $duplicateOrderIds = DB::table('payments')
            ->select('midtrans_order_id')
            ->whereNotNull('midtrans_order_id')
            ->groupBy('midtrans_order_id')
            ->havingRaw('COUNT(*) > 1')
            ->pluck('midtrans_order_id')
            ->all();

        if ($duplicateOrderIds !== []) {
            throw new \RuntimeException(
                'Cannot add unique index on payments.midtrans_order_id; duplicate values exist: '
                .implode(', ', $duplicateOrderIds)
            );
        }

        Schema::table('payments', function (Blueprint $table) {
            $table->string('gateway_status', 32)->nullable()->after('gateway');
            $table->unique('midtrans_order_id', 'payments_midtrans_order_id_unique');
        });

        DB::statement("ALTER TABLE payments MODIFY status ENUM('paid','pending','refunded','cancelled','failed','expired') NOT NULL DEFAULT 'pending'");
    }

    public function down(): void
    {
        // Map only statuses removed from the old enum, preserving paid, pending, refunded, and cancelled.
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
