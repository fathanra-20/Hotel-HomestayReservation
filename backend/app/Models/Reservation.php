<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Reservation extends Model
{
    protected $table = 'reservations';

    protected $primaryKey = 'reservation_id';

    protected $fillable = [
        'booking_code',
        'user_id',
        'room_id',
        'check_in',
        'check_out',
        'total_nights',
        'guest_count',
        'price_per_night',
        'total_price',
        'voucher_code',
        'discount_amount',
        'status',
        'payment_deadline',
    ];

    protected function casts(): array
    {
        return [
            'check_in' => 'date:Y-m-d',
            'check_out' => 'date:Y-m-d',
            'payment_deadline' => 'datetime',
            'total_nights' => 'integer',
            'guest_count' => 'integer',
            'price_per_night' => 'decimal:2',
            'total_price' => 'decimal:2',
            'discount_amount' => 'decimal:2',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id', 'user_id');
    }

    public function room()
    {
        return $this->belongsTo(Room::class, 'room_id', 'room_id');
    }

    public function payment()
    {
        return $this->hasOne(Payment::class, 'reservation_id', 'reservation_id');
    }

    public function statusLogs()
    {
        return $this->hasMany(ReservationStatusLog::class, 'reservation_id', 'reservation_id')
            ->orderBy('log_id');
    }
}
