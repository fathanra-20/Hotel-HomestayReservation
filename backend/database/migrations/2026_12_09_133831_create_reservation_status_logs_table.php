
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reservation_status_logs', function (Blueprint $table) {
            $table->id('log_id');

            $table->unsignedBigInteger('reservation_id');
            $table->string('old_status', 30)->nullable();
            $table->string('new_status', 30);
            $table->unsignedBigInteger('changed_by')->nullable();
            $table->dateTime('changed_at')->useCurrent();

            $table->index(
                'reservation_id',
                'idx_status_logs_reservation'
            );

            $table->foreign('reservation_id', 'fk_logs_reservation')
                ->references('reservation_id')
                ->on('reservations')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            $table->foreign('changed_by', 'fk_logs_user')
                ->references('user_id')
                ->on('users')
                ->nullOnDelete()
                ->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reservation_status_logs');
    }
};
