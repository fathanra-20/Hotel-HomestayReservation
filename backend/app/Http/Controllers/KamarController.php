<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ApiResponse;
use App\Http\Controllers\Concerns\HandlesRelations;
use App\Http\Requests\KamarRequest;
use App\Http\Resources\KamarResource;
use App\Models\Kamar;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class KamarController extends Controller
{
    use ApiResponse, HandlesRelations;

    public function index(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', $request->query('q', '')));
        $perPage = max(1, min((int) $request->query('per_page', 10), 100));

        $query = Kamar::query()
            ->with(['tipeKamar', 'fasilitas'])
            ->orderByDesc('id');

        if ($search !== '') {
            $query->where(function ($builder) use ($search) {
                $builder->where('nomor_kamar', 'like', '%'.$search.'%')
                    ->orWhere('nama', 'like', '%'.$search.'%');
            });
        }

        $tipeKamarId = $request->query('tipe_kamar_id', $request->query('room_type_id'));

        if ($tipeKamarId !== null && $tipeKamarId !== '' && $tipeKamarId !== 'all') {
            $query->where('tipe_kamar_id', $tipeKamarId);
        }

        $tipeKamarName = $request->query('tipe_kamar', $request->query('room_type_name'));

        if ($tipeKamarName !== null && $tipeKamarName !== '' && $tipeKamarName !== 'all') {
            $query->whereHas('tipeKamar', function ($builder) use ($tipeKamarName) {
                $builder->where('nama', $tipeKamarName);
            });
        }

        $status = $request->query('status');

        if ($status !== null && $status !== '' && $status !== 'all') {
            $query->where('status', $status);
        }

        $paginator = $query->paginate($perPage)->withQueryString();

        return $this->success(
            KamarResource::collection($paginator->items()),
            'Daftar kamar.',
            $this->paginationMeta($paginator),
        );
    }

    public function show(Kamar $kamar): JsonResponse
    {
        return $this->success(
            new KamarResource($kamar->load(['tipeKamar', 'fasilitas'])),
            'Detail kamar.',
        );
    }

    public function store(KamarRequest $request): JsonResponse
    {
        $data = $request->validated();

        $kamar = new Kamar;
        $kamar->tipe_kamar_id = $data['tipe_kamar_id'];
        $kamar->nomor_kamar = $data['nomor_kamar'];
        $kamar->nama = $data['nama'];
        $kamar->status = $data['status'];
        $kamar->harga = $data['harga'] ?? null;

        if ($request->exists('foto') || $request->hasFile('foto')) {
            $kamar->foto = $this->resolveImage($request, 'foto');
        }

        $kamar->save();

        if ($request->exists('fasilitas')) {
            $kamar->fasilitas()->sync($this->resolveFasilitasIds((array) $request->input('fasilitas', [])));
        }

        return $this->success(
            new KamarResource($kamar->load(['tipeKamar', 'fasilitas'])),
            'Kamar berhasil dibuat.',
            status: 201,
        );
    }

    public function update(KamarRequest $request, Kamar $kamar): JsonResponse
    {
        $data = $request->validated();

        foreach (['tipe_kamar_id', 'nomor_kamar', 'nama', 'status', 'harga'] as $field) {
            if (array_key_exists($field, $data)) {
                $kamar->{$field} = $data[$field];
            }
        }

        if ($request->exists('foto') || $request->hasFile('foto')) {
            $kamar->foto = $this->resolveImage($request, 'foto');
        }

        $kamar->save();

        if ($request->exists('fasilitas')) {
            $kamar->fasilitas()->sync($this->resolveFasilitasIds((array) $request->input('fasilitas', [])));
        }

        return $this->success(
            new KamarResource($kamar->load(['tipeKamar', 'fasilitas'])),
            'Kamar berhasil diperbarui.',
        );
    }

    public function destroy(Kamar $kamar): JsonResponse
    {
        $kamar->fasilitas()->detach();
        $kamar->delete();

        return $this->success(null, 'Kamar berhasil dihapus.');
    }
}
