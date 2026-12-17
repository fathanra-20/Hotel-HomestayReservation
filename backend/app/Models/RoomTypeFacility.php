<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\Pivot;

#[Fillable(['room_type_id', 'facility_id'])]
class RoomTypeFacility extends Pivot
{
    protected $table = 'room_type_facilities';

    protected $primaryKey = 'room_type_facility_id';

    protected $keyType = 'int';

    public $incrementing = true;

    public $timestamps = false;

    public function roomType(): BelongsTo
    {
        return $this->belongsTo(RoomType::class, 'room_type_id', 'room_type_id');
    }

    public function facility(): BelongsTo
    {
        return $this->belongsTo(Facility::class, 'facility_id', 'facility_id');
    }
}
