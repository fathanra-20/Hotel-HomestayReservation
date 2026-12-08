<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class KamarResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'tipe_kamar_id' => $this->tipe_kamar_id,
            'room_type_id' => $this->tipe_kamar_id,
            'nomor_kamar' => $this->nomor_kamar,
            'nomorKamar' => $this->nomor_kamar,
            'room_number' => $this->nomor_kamar,
            'nama' => $this->nama,
            'name' => $this->nama,
            'status' => $this->status,
            'harga' => $this->harga !== null ? (float) $this->harga : null,
            'hargaPermalam' => $this->harga !== null ? (float) $this->harga : null,
            'price_per_night' => $this->harga !== null ? (float) $this->harga : null,
            'foto' => $this->foto,
            'image' => $this->foto,
            'tipe_kamar' => new TipeKamarResource($this->whenLoaded('tipeKamar')),
            'fasilitas' => FasilitasResource::collection($this->whenLoaded('fasilitas')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
