<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FasilitasResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nama' => $this->nama,
            'name' => $this->nama,
            'ikon' => $this->ikon,
            'icon' => $this->ikon,
            'deskripsi' => $this->deskripsi,
            'description' => $this->deskripsi,
            'jumlah_kamar' => $this->whenCounted('kamar'),
            'kamar_count' => $this->whenCounted('kamar'),
            'tipe_kamar_count' => $this->whenCounted('tipeKamar'),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
