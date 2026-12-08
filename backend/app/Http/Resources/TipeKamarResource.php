<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TipeKamarResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nama' => $this->nama,
            'tipeKamar' => $this->nama,
            'name' => $this->nama,
            'deskripsi' => $this->deskripsi,
            'description' => $this->deskripsi,
            'harga_dasar' => (float) $this->harga_dasar,
            'hargaPermalam' => (float) $this->harga_dasar,
            'price' => (float) $this->harga_dasar,
            'price_per_night' => (float) $this->harga_dasar,
            'kapasitas' => $this->kapasitas,
            'capacity' => $this->kapasitas,
            'gambar' => $this->gambar,
            'image' => $this->gambar,
            'jumlah_kamar' => $this->whenCounted('kamar'),
            'jumlahKamar' => $this->whenCounted('kamar'),
            'fasilitas' => FasilitasResource::collection($this->whenLoaded('fasilitas')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
