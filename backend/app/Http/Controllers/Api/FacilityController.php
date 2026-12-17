<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreFacilityRequest;
use App\Models\Facility;
use App\Models\RoomType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FacilityController extends Controller
{
    use PresentsData;

    public function index()
    {
        $facilities = Facility::with('roomTypes')->orderBy('name')->get();

        return response()->json([
            'data' => $facilities->map(fn (Facility $facility) => $this->presentFacility($facility))->values(),
        ]);
    }

    public function show(Facility $facility)
    {
        $facility->load('roomTypes');

        return response()->json(['data' => $this->presentFacility($facility)]);
    }

    public function store(StoreFacilityRequest $request)
    {
        $data = $request->validated();
        $facility = Facility::create([
            'name' => trim($data['name']),
            'icon' => $data['icon'] ?? null,
        ]);

        return response()->json([
            'message' => 'Fasilitas berhasil dibuat.',
            'data' => $this->presentFacility($facility->fresh()),
        ], 201);
    }

    public function update(StoreFacilityRequest $request, Facility $facility)
    {
        $data = $request->validated();
        $facility->update([
            'name' => trim($data['name']),
            'icon' => $data['icon'] ?? $facility->icon,
        ]);

        return response()->json([
            'message' => 'Fasilitas berhasil diperbarui.',
            'data' => $this->presentFacility($facility->fresh()),
        ]);
    }

    public function updateUsage(Request $request, Facility $facility)
    {
        $request->validate([
            'room_type_ids' => ['present', 'array'],
            'room_type_ids.*' => ['nullable'],
        ]);

        $selectedIds = collect($request->input('room_type_ids', []))
            ->map(fn ($value) => (int) preg_replace('/\D/', '', (string) $value))
            ->filter()
            ->unique()
            ->values();

        DB::transaction(function () use ($facility, $selectedIds) {
            RoomType::query()->pluck('room_type_id')->each(function ($roomTypeId) use ($facility, $selectedIds) {
                if ($selectedIds->contains((int) $roomTypeId)) {
                    DB::table('room_type_facilities')->insertOrIgnore([
                        'room_type_id' => $roomTypeId,
                        'facility_id' => $facility->facility_id,
                    ]);
                } else {
                    DB::table('room_type_facilities')
                        ->where('room_type_id', $roomTypeId)
                        ->where('facility_id', $facility->facility_id)
                        ->delete();
                }
            });
        });

        $facility->load('roomTypes');

        return response()->json([
            'message' => 'Penggunaan fasilitas berhasil diperbarui.',
            'data' => $this->presentFacility($facility),
        ]);
    }

    public function destroy(Facility $facility)
    {
        $facility->roomTypes()->detach();
        $facility->delete();

        return response()->json(['message' => 'Fasilitas berhasil dihapus.']);
    }
}
