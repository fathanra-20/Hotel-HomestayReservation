<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable([
    'booking_code',
    'user_id',
    'room_id',
    'check_in',
    'check_out',
    'total_nights',
    'guest_count',
    'price_per_night',
    'total_price',
    'status',
    'payment_deadline',
])]
class Reservation extends Model
{
    public const STATUS_PENDING = 'pending';
    public const STATUS_CONFIRMED = 'confirmed';
    public const STATUS_CHECKED_IN = 'checked_in';
    public const STATUS_COMPLETED = 'completed';
    public const STATUS_CANCELLED = 'cancelled';

    public const STATUSES = [
        self::STATUS_PENDING,
        self::STATUS_CONFIRMED,
        self::STATUS_CHECKED_IN,
        self::STATUS_COMPLETED,
        self::STATUS_CANCELLED,
    ];

    protected $table = 'reservations';

    protected $primaryKey = 'reservation_id';

    protected $keyType = 'int';

    public $incrementing = true;

    protected function casts(): array
    {
        return [
            'check_in' => 'date',
            'check_out' => 'date',
            'total_nights' => 'integer',
            'guest_count' => 'integer',
            'price_per_night' => 'decimal:2',
            'total_price' => 'decimal:2',
            'payment_deadline' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id', 'user_id');
    }

    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class, 'room_id', 'room_id');
    }

    public function payment(): HasOne
    {
        return $this->hasOne(Payment::class, 'reservation_id', 'reservation_id');
    }

    public function statusLogs(): HasMany
    {
        return $this->hasMany(ReservationStatusLog::class, 'reservation_id', 'reservation_id');
    }
}
