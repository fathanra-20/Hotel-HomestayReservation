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
        'slug',
        'category',
        'wing',
        'tagline',
        'story_title',
        'story_paragraphs',
        'area_sqm',
        'bed_type',
        'smoking_policy',
        'location_note',
        'badge_label',
        'highlight_tag',
        'rating',
        'review_count',
        'gallery',
        'sub_ratings',
        'reviews',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'capacity' => 'integer',
            'story_paragraphs' => 'array',
            'area_sqm' => 'integer',
            'rating' => 'decimal:2',
            'review_count' => 'integer',
            'gallery' => 'array',
            'sub_ratings' => 'array',
            'reviews' => 'array',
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
