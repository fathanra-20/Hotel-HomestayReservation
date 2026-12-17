<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RoomType extends Model
{
    protected $table = 'room_types';

    protected $primaryKey = 'room_type_id';

    protected $fillable = [
        'name',
        'description',
        'price',
        'capacity',
        'image',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'capacity' => 'integer',
        ];
    }

    public function rooms()
    {
        return $this->hasMany(Room::class, 'room_type_id', 'room_type_id');
    }

    public function facilities()
    {
        return $this->belongsToMany(
            Facility::class,
            'room_type_facilities',
            'room_type_id',
            'facility_id',
            'room_type_id',
            'facility_id'
        );
    }
}
