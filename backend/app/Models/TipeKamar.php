<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['nama', 'deskripsi', 'harga_dasar', 'kapasitas', 'gambar'])]
class TipeKamar extends Model
{
    use HasFactory;

    protected $table = 'tipe_kamar';

    protected function casts(): array
    {
        return [
            'harga_dasar' => 'decimal:2',
            'kapasitas' => 'integer',
        ];
    }

    public function kamar(): HasMany
    {
        return $this->hasMany(Kamar::class, 'tipe_kamar_id');
    }

    public function fasilitas(): BelongsToMany
    {
        return $this->belongsToMany(Fasilitas::class, 'fasilitas_tipe_kamar', 'tipe_kamar_id', 'fasilitas_id');
    }
}
