<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreRoomTypeRequest;
use App\Models\Facility;
use App\Models\RoomType;
use Illuminate\Http\Request;

class RoomTypeController extends Controller
{
    use PresentsData;

    public function index()
    {
        $types = RoomType::with(['facilities', 'rooms'])->orderBy('name')->get();

        return response()->json([
            'data' => $types->map(fn (RoomType $type) => $this->presentRoomType($type))->values(),
        ]);
    }

    public function show(RoomType $roomType)
    {
        return response()->json(['data' => $this->presentRoomType($roomType)]);
    }

    public function store(StoreRoomTypeRequest $request)
    {
        $validated = $request->validated();

        $type = RoomType::create([
            'name' => trim((string) ($validated['name'] ?? $validated['tipeKamar'] ?? '')),
            'description' => $validated['description'] ?? null,
            'price' => $validated['price'] ?? $validated['hargaPermalam'],
            'capacity' => $validated['capacity'],
            'image' => $validated['image'] ?? null,
        ]);

        $this->syncFacilities($request, $type);

        return response()->json([
            'message' => 'Tipe kamar berhasil dibuat.',
            'data' => $this->presentRoomType($type->fresh()),
        ], 201);
    }

    public function update(StoreRoomTypeRequest $request, RoomType $roomType)
    {
        $validated = $request->validated();
        $payload = [];

        $name = $validated['name'] ?? $validated['tipeKamar'] ?? null;
        if ($name !== null) {
            $payload['name'] = trim((string) $name);
        }
        if ($request->has('description')) {
            $payload['description'] = $validated['description'] ?? null;
        }
        $price = $validated['price'] ?? $validated['hargaPermalam'] ?? null;
        if ($price !== null) {
            $payload['price'] = $price;
        }
        if (isset($validated['capacity'])) {
            $payload['capacity'] = $validated['capacity'];
        }
        if ($request->has('image')) {
            $payload['image'] = $validated['image'] ?? null;
        }

        $roomType->update($payload);
        $this->syncFacilities($request, $roomType);

        return response()->json([
            'message' => 'Tipe kamar berhasil diperbarui.',
            'data' => $this->presentRoomType($roomType->fresh()),
        ]);
    }

    public function destroy(RoomType $roomType)
    {
        if ($roomType->rooms()->exists()) {
            return response()->json([
                'message' => 'Tipe kamar tidak dapat dihapus karena masih memiliki kamar atau reservasi aktif.',
            ], 409);
        }

        $roomType->facilities()->detach();
        $roomType->delete();

        return response()->json(['message' => 'Tipe kamar berhasil dihapus.']);
    }

    private function syncFacilities(Request $request, RoomType $type): void
    {
        if (! $request->hasAny(['facilities', 'fasilitas'])) {
            return;
        }

        $items = $request->input('facilities', $request->input('fasilitas', []));
        $ids = collect(is_array($items) ? $items : [])
            ->map(function ($value) {
                if (is_numeric($value)) {
                    return (int) $value;
                }

                return Facility::where('name', (string) $value)->value('facility_id');
            })
            ->filter()
            ->unique()
            ->values()
            ->all();

        $type->facilities()->sync($ids);
    }
}
