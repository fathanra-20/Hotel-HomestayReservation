<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'payment_code',
    'reservation_id',
    'method',
    'amount',
    'status',
    'paid_at',
])]
class Payment extends Model
{
    public const METHOD_TUNAI = 'tunai';
    public const METHOD_QRIS = 'qris';
    public const METHOD_TRANSFER = 'transfer';

    public const METHODS = [
        self::METHOD_TUNAI,
        self::METHOD_QRIS,
        self::METHOD_TRANSFER,
    ];

    public const STATUS_PENDING = 'pending';
    public const STATUS_PAID = 'paid';
    public const STATUS_REFUNDED = 'refunded';

    public const STATUSES = [
        self::STATUS_PENDING,
        self::STATUS_PAID,
        self::STATUS_REFUNDED,
    ];

    protected $table = 'payments';

    protected $primaryKey = 'payment_id';

    protected $keyType = 'int';

    public $incrementing = true;

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'paid_at' => 'datetime',
        ];
    }

    public function reservation(): BelongsTo
    {
        return $this->belongsTo(Reservation::class, 'reservation_id', 'reservation_id');
    }
}
