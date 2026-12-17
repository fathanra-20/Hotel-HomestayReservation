<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['room_type_id', 'room_number', 'name', 'status', 'image'])]
class Room extends Model
{
    public const STATUS_AKTIF = 'Aktif';
    public const STATUS_MAINTENANCE = 'Maintenance';

    protected $table = 'rooms';

    protected $primaryKey = 'room_id';

    protected $keyType = 'int';

    public $incrementing = true;

    public function roomType(): BelongsTo
    {
        return $this->belongsTo(RoomType::class, 'room_type_id', 'room_type_id');
    }

    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class, 'room_id', 'room_id');
    }
}
