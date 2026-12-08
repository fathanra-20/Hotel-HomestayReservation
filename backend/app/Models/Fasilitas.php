<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

#[Fillable(['nama', 'ikon', 'deskripsi'])]
class Fasilitas extends Model
{
    use HasFactory;

    protected $table = 'fasilitas';

    public function kamar(): BelongsToMany
    {
        return $this->belongsToMany(Kamar::class, 'fasilitas_kamar', 'fasilitas_id', 'kamar_id');
    }

    public function tipeKamar(): BelongsToMany
    {
        return $this->belongsToMany(TipeKamar::class, 'fasilitas_tipe_kamar', 'fasilitas_id', 'tipe_kamar_id');
    }
}
