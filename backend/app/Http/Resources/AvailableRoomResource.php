<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AvailableRoomResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'room_id' => $this->room_id,
            'room_number' => $this->room_number,
            'name' => $this->name,
            'status' => $this->status,
            'image' => $this->image,
            'room_type' => $this->whenLoaded('roomType', function () {
                return [
                    'room_type_id' => $this->roomType->room_type_id,
                    'name' => $this->roomType->name,
                    'description' => $this->roomType->description,
                    'price' => $this->roomType->price,
                    'capacity' => $this->roomType->capacity,
                    'image' => $this->roomType->image,
                ];
            }),
        ];
    }
}
