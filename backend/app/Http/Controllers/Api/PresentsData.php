<?php

namespace App\Http\Controllers\Api;

use App\Models\Facility;
use App\Models\Payment;
use App\Models\Reservation;
use App\Models\Room;
use App\Models\RoomType;

trait PresentsData
{
    protected function presentFacility(Facility $facility): array
    {
        $roomTypes = $facility->relationLoaded('roomTypes') ? $facility->roomTypes : collect();

        return [
            'facility_id' => $facility->facility_id,
            'id' => 'FS-'.$facility->facility_id,
            'name' => $facility->name,
            'icon' => $facility->icon ?? '',
            'description' => '',
            'room_types' => $roomTypes->map(fn (RoomType $type) => [
                'id' => 'TK-'.$type->room_type_id,
                'room_type_id' => $type->room_type_id,
                'name' => $type->name,
                'tipeKamar' => $type->name,
            ])->values(),
            'room_types_count' => $roomTypes->count(),
            'created_at' => $facility->created_at?->toIso8601String(),
            'updated_at' => $facility->updated_at?->toIso8601String(),
        ];
    }

    protected function presentRoomType(RoomType $type, bool $withFacilities = true): array
    {
        $type->loadMissing(['rooms', 'facilities']);
        $facilities = $type->facilities;

        $rooms = $type->rooms->map(fn (Room $room) => [
            'room_id' => $room->room_id,
            'room_type_id' => $room->room_type_id,
            'room_number' => $room->room_number,
            'name' => $room->name,
            'status' => match ($room->status) {
                'Maintenance' => 'maintenance',
                default => 'available',
            },
            'created_at' => $room->created_at?->toIso8601String(),
            'updated_at' => $room->updated_at?->toIso8601String(),
        ])->values();

        return [
            'room_type_id' => $type->room_type_id,
            'id' => 'TK-'.$type->room_type_id,
            'name' => $type->name,
            'tipeKamar' => $type->name,
            'description' => $type->description ?? '',
            'price' => (float) $type->price,
            'hargaPermalam' => (float) $type->price,
            'capacity' => (int) $type->capacity,
            'image' => $type->image ?? '',
            'jumlahKamar' => $type->rooms->count(),
            'fasilitas' => $facilities->pluck('name')->values(),
            'facilities' => $withFacilities
                ? $facilities->map(fn (Facility $facility) => [
                    'facility_id' => $facility->facility_id,
                    'id' => 'FS-'.$facility->facility_id,
                    'name' => $facility->name,
                    'icon' => $facility->icon ?? '',
                ])->values()
                : [],
            'slug' => $type->slug ?? '',
            'category' => $type->category ?? '',
            'wing' => $type->wing ?? '',
            'tagline' => $type->tagline ?? '',
            'story_title' => $type->story_title ?? '',
            'story_paragraphs' => $type->story_paragraphs ?? [],
            'area_sqm' => (int) ($type->area_sqm ?? 0),
            'bed_type' => $type->bed_type ?? '',
            'smoking_policy' => $type->smoking_policy ?? '',
            'location_note' => $type->location_note ?? '',
            'badge_label' => $type->badge_label,
            'highlight_tag' => $type->highlight_tag,
            'rating' => (float) ($type->rating ?? 0),
            'review_count' => (int) ($type->review_count ?? 0),
            'gallery' => $type->gallery ?? [],
            'sub_ratings' => $type->sub_ratings ?? [],
            'reviews' => $type->reviews ?? [],
            'rooms' => $rooms,
            'created_at' => $type->created_at?->toIso8601String(),
            'updated_at' => $type->updated_at?->toIso8601String(),
        ];
    }

    protected function presentRoom(Room $room): array
    {
        $room->loadMissing('roomType');
        $active = array_key_exists('active_reservations_count', $room->getAttributes())
            ? (int) $room->getAttribute('active_reservations_count') > 0
            : $room->reservations()->whereIn('status', ['pending', 'confirmed', 'checked_in'])->exists();

        $price = (float) ($room->roomType?->price ?? 0);

        return [
            'room_id' => $room->room_id,
            'id' => 'KM-'.$room->room_id,
            'room_type_id' => $room->room_type_id,
            'room_number' => $room->room_number,
            'nomorKamar' => $room->room_number,
            'name' => $room->name,
            'tipeKamar' => $room->roomType?->name ?? '',
            'hargaPermalam' => $price,
            'price_per_night' => $price,
            'status' => $room->status,
            'image' => $room->image ?? '',
            'foto' => $room->image ?? '',
            'reservasiAktif' => $active,
            'room_type' => $room->roomType ? [
                'room_type_id' => $room->roomType->room_type_id,
                'name' => $room->roomType->name,
                'tipeKamar' => $room->roomType->name,
                'price' => (float) $room->roomType->price,
                'hargaPermalam' => (float) $room->roomType->price,
                'capacity' => (int) $room->roomType->capacity,
                'image' => $room->roomType->image ?? '',
            ] : null,
            'created_at' => $room->created_at?->toIso8601String(),
            'updated_at' => $room->updated_at?->toIso8601String(),
        ];
    }

    protected function presentPayment(?Payment $payment): ?array
    {
        if (! $payment) {
            return null;
        }

        return [
            'payment_id' => $payment->payment_id,
            'id' => 'PAY-'.$payment->payment_id,
            'payment_code' => $payment->payment_code,
            'reservation_id' => $payment->reservation_id,
            'method' => $payment->method,
            'amount' => (float) $payment->amount,
            'status' => $payment->status,
            'gateway' => $payment->gateway,
            'gateway_status' => $payment->gateway_status,
            'paid_at' => $payment->paid_at?->toIso8601String(),
            'created_at' => $payment->created_at?->toIso8601String(),
            'updated_at' => $payment->updated_at?->toIso8601String(),
        ];
    }

    protected function presentReservation(Reservation $reservation): array
    {
        $reservation->loadMissing(['user', 'room.roomType', 'payment', 'statusLogs']);
        $room = $reservation->room;

        return [
            'reservation_id' => $reservation->reservation_id,
            'id' => 'RSV-'.$reservation->reservation_id,
            'booking_code' => $reservation->booking_code,
            'user_id' => $reservation->user_id,
            'user_name' => $reservation->user?->name ?? '',
            'user_email' => $reservation->user?->email ?? '',
            'user_phone' => $reservation->user?->phone ?? '',
            'room_id' => $reservation->room_id,
            'room_type_id' => $room?->room_type_id,
            'room_number' => $room?->room_number ?? '',
            'room_type_name' => $room?->roomType?->name ?? '',
            'room_image' => $room?->image ?: ($room?->roomType?->image ?? ''),
            'check_in' => optional($reservation->check_in)->format('Y-m-d'),
            'check_out' => optional($reservation->check_out)->format('Y-m-d'),
            'total_nights' => (int) $reservation->total_nights,
            'guest_count' => (int) $reservation->guest_count,
            'price_per_night' => (float) $reservation->price_per_night,
            'total_price' => (float) $reservation->total_price,
            'voucher_code' => $reservation->voucher_code,
            'discount_amount' => (float) ($reservation->discount_amount ?? 0),
            'status' => $reservation->status,
            'payment_deadline' => $reservation->payment_deadline?->toIso8601String(),
            'created_at' => $reservation->created_at?->toIso8601String(),
            'updated_at' => $reservation->updated_at?->toIso8601String(),
            'payment' => $this->presentPayment($reservation->payment),
            'status_logs' => $reservation->statusLogs->map(fn ($log) => [
                'log_id' => $log->log_id,
                'reservation_id' => $log->reservation_id,
                'old_status' => $log->old_status,
                'new_status' => $log->new_status,
                'changed_by' => $log->changed_by,
                'changed_at' => $log->changed_at?->toIso8601String(),
                'note' => '',
            ])->values(),
        ];
    }
}
