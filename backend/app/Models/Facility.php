<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

#[Fillable(['name', 'icon'])]
class Facility extends Model
{
    protected $table = 'facilities';

    protected $primaryKey = 'facility_id';

    protected $keyType = 'int';

    public $incrementing = true;

    public function roomTypes(): BelongsToMany
    {
        return $this->belongsToMany(
            RoomType::class,
            'room_type_facilities',
            'facility_id',
            'room_type_id',
            'facility_id',
            'room_type_id'
        )->using(RoomTypeFacility::class);
    }
}
