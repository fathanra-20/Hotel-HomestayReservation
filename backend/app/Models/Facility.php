<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Facility extends Model
{
    protected $table = 'facilities';

    protected $primaryKey = 'facility_id';

    protected $fillable = [
        'name',
        'icon',
    ];

    public function roomTypes()
    {
        return $this->belongsToMany(
            RoomType::class,
            'room_type_facilities',
            'facility_id',
            'room_type_id',
            'facility_id',
            'room_type_id'
        );
    }
}
