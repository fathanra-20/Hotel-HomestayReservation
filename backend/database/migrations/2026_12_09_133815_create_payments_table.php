<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id('payment_id');

            $table->string('payment_code', 30)->unique();
            $table->unsignedBigInteger('reservation_id')->unique();
            $table->string('method', 50);
            $table->decimal('amount', 12, 2);

            $table->enum('status', [
                'paid',
                'pending',
                'refunded',
            ])->default('pending');

            $table->dateTime('paid_at')->nullable();
            $table->timestamps();

            $table->foreign('reservation_id', 'fk_payments_reservation')
                ->references('reservation_id')
                ->on('reservations')
                ->onUpdate('cascade');
        });

        DB::statement('ALTER TABLE payments ADD CONSTRAINT chk_payments_amount CHECK (amount >= 0)');
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};