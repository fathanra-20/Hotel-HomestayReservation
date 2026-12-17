<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['name', 'description', 'price', 'capacity', 'image'])]
class RoomType extends Model
{
    protected $table = 'room_types';

    protected $primaryKey = 'room_type_id';

    protected $keyType = 'int';

    public $incrementing = true;

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'capacity' => 'integer',
        ];
    }

    public function rooms(): HasMany
    {
        return $this->hasMany(Room::class, 'room_type_id', 'room_type_id');
    }

    public function facilities(): BelongsToMany
    {
        return $this->belongsToMany(
            Facility::class,
            'room_type_facilities',
            'room_type_id',
            'facility_id',
            'room_type_id',
            'facility_id'
        )->using(RoomTypeFacility::class);
    }
}
