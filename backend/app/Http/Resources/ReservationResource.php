<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ReservationResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'reservation_id' => $this->reservation_id,
            'booking_code' => $this->booking_code,
            'user_id' => $this->user_id,
            'room_id' => $this->room_id,
            'check_in' => $this->check_in?->format('Y-m-d'),
            'check_out' => $this->check_out?->format('Y-m-d'),
            'total_nights' => $this->total_nights,
            'guest_count' => $this->guest_count,
            'price_per_night' => $this->price_per_night,
            'total_price' => $this->total_price,
            'status' => $this->status,
            'payment_deadline' => $this->payment_deadline?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
            'room' => new AvailableRoomResource($this->whenLoaded('room')),
            'customer' => $this->whenLoaded('user', function () {
                return [
                    'user_id' => $this->user->user_id,
                    'name' => $this->user->name,
                    'email' => $this->user->email,
                    'phone' => $this->user->phone,
                ];
            }),
            'payment' => new PaymentResource($this->whenLoaded('payment')),
            'status_logs' => ReservationStatusLogResource::collection($this->whenLoaded('statusLogs')),
        ];
    }
}
