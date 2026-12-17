<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreRoomRequest;
use App\Models\Room;
use Illuminate\Http\Request;

class RoomController extends Controller
{
    use PresentsData;

    public function index()
    {
        $rooms = Room::with('roomType')
            ->withCount(['reservations as active_reservations_count' => function ($query) {
                $query->whereIn('status', ['pending', 'confirmed', 'checked_in']);
            }])
            ->orderBy('room_number')
            ->get();

        return response()->json([
            'data' => $rooms->map(fn (Room $room) => $this->presentRoom($room))->values(),
        ]);
    }

    public function show(Room $room)
    {
        $room->load('roomType')
            ->loadCount(['reservations as active_reservations_count' => function ($query) {
                $query->whereIn('status', ['pending', 'confirmed', 'checked_in']);
            }]);

        return response()->json(['data' => $this->presentRoom($room)]);
    }

    public function store(StoreRoomRequest $request)
    {
        $data = $this->normalize($request);
        $data['name'] = $data['name'] ?: 'Kamar '.$data['room_number'];

        $room = Room::create($data);

        return response()->json([
            'message' => 'Kamar berhasil dibuat.',
            'data' => $this->presentRoom($room->fresh()),
        ], 201);
    }

    public function update(StoreRoomRequest $request, Room $room)
    {
        $data = $this->normalize($request);
        if (empty($data['name'])) {
            unset($data['name']);
        }

        $room->update($data);

        return response()->json([
            'message' => 'Kamar berhasil diperbarui.',
            'data' => $this->presentRoom($room->fresh()),
        ]);
    }

    public function destroy(Room $room)
    {
        $active = $room->reservations()->whereIn('status', ['pending', 'confirmed', 'checked_in'])->exists();
        if ($active) {
            return response()->json(['message' => 'Kamar tidak dapat dihapus karena memiliki reservasi aktif.'], 409);
        }

        $hasHistory = $room->reservations()->exists();
        if ($hasHistory) {
            return response()->json(['message' => 'Kamar tidak dapat dihapus karena memiliki riwayat reservasi.'], 409);
        }

        $room->delete();

        return response()->json(['message' => 'Kamar berhasil dihapus.']);
    }

    /**
     * @return array<string, mixed>
     */
    private function normalize(Request $request): array
    {
        $validated = $request->validated();
        $status = strtolower((string) ($validated['status'] ?? 'Aktif'));
        if (! in_array($status, ['aktif', 'maintenance'], true)) {
            $status = 'aktif';
        }

        return [
            'room_type_id' => $validated['room_type_id'],
            'room_number' => trim((string) ($validated['room_number'] ?? $validated['nomorKamar'] ?? '')),
            'name' => trim((string) ($validated['name'] ?? '')),
            'status' => $status === 'maintenance' ? 'Maintenance' : 'Aktif',
            'image' => $validated['image'] ?? $validated['foto'] ?? null,
        ];
    }
}
