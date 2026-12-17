<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AvailableRoomsRequest;
use App\Models\Reservation;
use App\Models\Room;
use App\Models\RoomType;
use Carbon\Carbon;
use Illuminate\Http\Request;

class AvailabilityController extends Controller
{
    public function available(AvailableRoomsRequest $request)
    {
        $validated = $request->validated();
        $checkIn = Carbon::parse($validated['check_in']);
        $checkOut = Carbon::parse($validated['check_out']);
        $checkInDate = $checkIn->toDateString();
        $checkOutDate = $checkOut->toDateString();
        $nights = (int) $checkIn->diffInDays($checkOut);

        $rooms = Room::with('roomType')
            ->where('status', 'Aktif')
            ->when(! empty($validated['room_type_id']), function ($query) use ($validated) {
                $query->where('room_type_id', $validated['room_type_id']);
            })
            ->when(! empty($validated['guests']), function ($query) use ($validated) {
                $query->whereHas('roomType', function ($typeQuery) use ($validated) {
                    $typeQuery->where('capacity', '>=', $validated['guests']);
                });
            })
            ->whereDoesntHave('reservations', function ($query) use ($checkInDate, $checkOutDate) {
                $query->whereIn('status', ['pending', 'confirmed', 'checked_in'])
                    ->where('check_in', '<', $checkOutDate)
                    ->where('check_out', '>', $checkInDate);
            })
            ->orderBy('room_number')
            ->get()
            ->map(function (Room $room) use ($nights) {
                $price = (float) ($room->roomType?->price ?? 0);

                return [
                    'room_id' => $room->room_id,
                    'room_type_id' => $room->room_type_id,
                    'room_number' => $room->room_number,
                    'name' => $room->name,
                    'status' => $room->status,
                    'image' => $room->image ?? '',
                    'room_type_name' => $room->roomType?->name ?? '',
                    'capacity' => (int) ($room->roomType?->capacity ?? 0),
                    'price_per_night' => $price,
                    'nights' => $nights,
                    'total' => round($price * $nights, 2),
                ];
            })->values();

        $roomTypeAvailability = RoomType::query()
            ->when(! empty($validated['room_type_id']), function ($query) use ($validated) {
                $query->where('room_type_id', $validated['room_type_id']);
            })
            ->when(! empty($validated['guests']), function ($query) use ($validated) {
                $query->where('capacity', '>=', $validated['guests']);
            })
            ->orderBy('room_type_id')
            ->get()
            ->map(function (RoomType $type) use ($checkInDate, $checkOutDate) {
                $totalRooms = Room::where('room_type_id', $type->room_type_id)
                    ->where('status', 'Aktif')
                    ->count();

                $reservedRooms = Reservation::whereIn('status', ['pending', 'confirmed', 'checked_in'])
                    ->whereHas('room', function ($query) use ($type) {
                        $query->where('room_type_id', $type->room_type_id)
                            ->where('status', 'Aktif');
                    })
                    ->where('check_in', '<', $checkOutDate)
                    ->where('check_out', '>', $checkInDate)
                    ->distinct('room_id')
                    ->count('room_id');

                return [
                    'room_type_id' => $type->room_type_id,
                    'name' => $type->name,
                    'total_rooms' => $totalRooms,
                    'reserved_rooms' => $reservedRooms,
                    'remaining' => max(0, $totalRooms - $reservedRooms),
                ];
            })->values();

        return response()->json([
            'data' => [
                'check_in' => $checkInDate,
                'check_out' => $checkOutDate,
                'nights' => $nights,
                'rooms' => $rooms,
                'room_type_availability' => $roomTypeAvailability,
            ],
        ]);
    }

    public function adminIndex(Request $request)
    {
        $validated = $request->validate([
            'start' => ['nullable', 'date'],
            'days' => ['nullable', 'integer', 'min:1', 'max:31'],
            'room_type_id' => ['nullable', 'string'],
        ]);

        $start = isset($validated['start']) ? Carbon::parse($validated['start']) : Carbon::today();
        $days = (int) ($validated['days'] ?? 7);
        $rangeStart = $start->toDateString();
        $rangeEndExclusive = $start->copy()->addDays($days)->toDateString();

        $roomTypeFilter = $validated['room_type_id'] ?? null;
        if ($roomTypeFilter === 'all' || $roomTypeFilter === '') {
            $roomTypeFilter = null;
        }
        if ($roomTypeFilter !== null) {
            $roomTypeFilter = (int) preg_replace('/\D/', '', (string) $roomTypeFilter) ?: null;
        }

        $roomsQuery = Room::with('roomType')
            ->when($roomTypeFilter, fn ($query) => $query->where('room_type_id', $roomTypeFilter));

        $roomIds = $roomsQuery->pluck('room_id')->all();

        $rooms = $roomsQuery->orderBy('room_number')->get()->map(fn (Room $room) => [
            'id' => $room->room_id,
            'room_id' => $room->room_id,
            'room_number' => $room->room_number,
            'room_type_name' => $room->roomType?->name ?? '',
            'room_type_id' => $room->room_type_id,
            'status' => $room->status,
        ])->values();

        $reservations = Reservation::with('user')
            ->whereIn('status', ['pending', 'confirmed', 'checked_in'])
            ->whereIn('room_id', $roomIds)
            ->where('check_in', '<', $rangeEndExclusive)
            ->where('check_out', '>', $rangeStart)
            ->orderBy('check_in')
            ->get()
            ->map(fn (Reservation $reservation) => [
                'id' => $reservation->reservation_id,
                'reservation_id' => $reservation->reservation_id,
                'room_id' => $reservation->room_id,
                'booking_code' => $reservation->booking_code,
                'user_name' => $reservation->user?->name ?? '',
                'check_in' => $reservation->check_in?->format('Y-m-d'),
                'check_out' => $reservation->check_out?->format('Y-m-d'),
                'status' => $reservation->status,
            ])->values();

        return response()->json([
            'data' => [
                'rooms' => $rooms,
                'reservations' => $reservations,
            ],
        ]);
    }
}
