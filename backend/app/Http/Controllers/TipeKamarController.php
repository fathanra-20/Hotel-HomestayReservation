<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ApiResponse;
use App\Http\Controllers\Concerns\HandlesRelations;
use App\Http\Requests\TipeKamarRequest;
use App\Http\Resources\TipeKamarResource;
use App\Models\TipeKamar;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TipeKamarController extends Controller
{
    use ApiResponse, HandlesRelations;

    public function index(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', $request->query('q', '')));
        $perPage = max(1, min((int) $request->query('per_page', 10), 100));

        $query = TipeKamar::query()
            ->withCount('kamar')
            ->with('fasilitas')
            ->orderByDesc('id');

        if ($search !== '') {
            $query->where('nama', 'like', '%'.$search.'%');
        }

        $paginator = $query->paginate($perPage)->withQueryString();

        return $this->success(
            TipeKamarResource::collection($paginator->items()),
            'Daftar tipe kamar.',
            $this->paginationMeta($paginator),
        );
    }

    public function show(TipeKamar $tipeKamar): JsonResponse
    {
        return $this->success(
            new TipeKamarResource($tipeKamar->loadCount('kamar')->load('fasilitas')),
            'Detail tipe kamar.',
        );
    }

    public function store(TipeKamarRequest $request): JsonResponse
    {
        $data = $request->validated();

        $tipe = new TipeKamar;
        $tipe->nama = $data['nama'];
        $tipe->harga_dasar = $data['harga_dasar'];
        $tipe->kapasitas = $data['kapasitas'];
        $tipe->deskripsi = $data['deskripsi'] ?? null;

        if ($request->exists('gambar') || $request->hasFile('gambar')) {
            $tipe->gambar = $this->resolveImage($request, 'gambar');
        }

        $tipe->save();

        if ($request->exists('fasilitas')) {
            $tipe->fasilitas()->sync($this->resolveFasilitasIds((array) $request->input('fasilitas', [])));
        }

        return $this->success(
            new TipeKamarResource($tipe->loadCount('kamar')->load('fasilitas')),
            'Tipe kamar berhasil dibuat.',
            status: 201,
        );
    }

    public function update(TipeKamarRequest $request, TipeKamar $tipeKamar): JsonResponse
    {
        $data = $request->validated();

        if (array_key_exists('nama', $data)) {
            $tipeKamar->nama = $data['nama'];
        }
        if (array_key_exists('harga_dasar', $data)) {
            $tipeKamar->harga_dasar = $data['harga_dasar'];
        }
        if (array_key_exists('kapasitas', $data)) {
            $tipeKamar->kapasitas = $data['kapasitas'];
        }
        if (array_key_exists('deskripsi', $data)) {
            $tipeKamar->deskripsi = $data['deskripsi'];
        }
        if ($request->exists('gambar') || $request->hasFile('gambar')) {
            $tipeKamar->gambar = $this->resolveImage($request, 'gambar');
        }

        $tipeKamar->save();

        if ($request->exists('fasilitas')) {
            $tipeKamar->fasilitas()->sync($this->resolveFasilitasIds((array) $request->input('fasilitas', [])));
        }

        return $this->success(
            new TipeKamarResource($tipeKamar->loadCount('kamar')->load('fasilitas')),
            'Tipe kamar berhasil diperbarui.',
        );
    }

    public function destroy(TipeKamar $tipeKamar): JsonResponse
    {
        if ($tipeKamar->kamar()->exists()) {
            return $this->error(
                'Tipe kamar masih dipakai oleh kamar dan tidak dapat dihapus.',
                409,
            );
        }

        $tipeKamar->fasilitas()->detach();
        $tipeKamar->delete();

        return $this->success(null, 'Tipe kamar berhasil dihapus.');
    }
}
