<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ApiResponse;
use App\Http\Requests\FasilitasRequest;
use App\Http\Resources\FasilitasResource;
use App\Models\Fasilitas;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FasilitasController extends Controller
{
    use ApiResponse;

    public function index(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', $request->query('q', '')));
        $perPage = max(1, min((int) $request->query('per_page', 10), 100));

        $query = Fasilitas::query()
            ->withCount(['kamar', 'tipeKamar'])
            ->orderByDesc('id');

        if ($search !== '') {
            $query->where('nama', 'like', '%'.$search.'%');
        }

        $paginator = $query->paginate($perPage)->withQueryString();

        return $this->success(
            FasilitasResource::collection($paginator->items()),
            'Daftar fasilitas.',
            $this->paginationMeta($paginator),
        );
    }

    public function show(Fasilitas $fasilitas): JsonResponse
    {
        return $this->success(
            new FasilitasResource($fasilitas->loadCount(['kamar', 'tipeKamar'])),
            'Detail fasilitas.',
        );
    }

    public function store(FasilitasRequest $request): JsonResponse
    {
        $data = $request->validated();

        $fasilitas = Fasilitas::query()->create([
            'nama' => $data['nama'],
            'ikon' => $data['ikon'],
            'deskripsi' => $data['deskripsi'] ?? null,
        ]);

        if ($request->exists('tipe_kamar_ids')) {
            $fasilitas->tipeKamar()->sync((array) $request->input('tipe_kamar_ids', []));
        }

        return $this->success(
            new FasilitasResource($fasilitas->loadCount(['kamar', 'tipeKamar'])),
            'Fasilitas berhasil dibuat.',
            status: 201,
        );
    }

    public function update(FasilitasRequest $request, Fasilitas $fasilitas): JsonResponse
    {
        $data = $request->validated();

        foreach (['nama', 'ikon', 'deskripsi'] as $field) {
            if (array_key_exists($field, $data)) {
                $fasilitas->{$field} = $data[$field];
            }
        }

        $fasilitas->save();

        if ($request->exists('tipe_kamar_ids')) {
            $fasilitas->tipeKamar()->sync((array) $request->input('tipe_kamar_ids', []));
        }

        return $this->success(
            new FasilitasResource($fasilitas->loadCount(['kamar', 'tipeKamar'])),
            'Fasilitas berhasil diperbarui.',
        );
    }

    public function destroy(Fasilitas $fasilitas): JsonResponse
    {
        $fasilitas->kamar()->detach();
        $fasilitas->tipeKamar()->detach();
        $fasilitas->delete();

        return $this->success(null, 'Fasilitas berhasil dihapus.');
    }
}
