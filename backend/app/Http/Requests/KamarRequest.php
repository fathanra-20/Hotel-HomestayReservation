<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\ResolvesAliases;
use App\Models\Kamar;
use App\Models\TipeKamar;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class KamarRequest extends FormRequest
{
    use ResolvesAliases;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->mapAliases([
            'nomor_kamar' => ['nomorKamar', 'room_number'],
            'nama' => ['name'],
            'harga' => ['hargaPermalam', 'price_per_night', 'price'],
            'foto' => ['image'],
        ]);

        $all = $this->all();
        $tipeId = $all['tipe_kamar_id'] ?? $all['room_type_id'] ?? null;

        if ($tipeId === null || $tipeId === '') {
            $typeName = $all['tipeKamar'] ?? $all['tipe_kamar'] ?? $all['room_type_name'] ?? null;

            if ($typeName !== null && $typeName !== '') {
                $tipeId = TipeKamar::query()
                    ->whereRaw('LOWER(nama) = ?', [mb_strtolower(trim((string) $typeName))])
                    ->value('id');
            }
        } else {
            $tipeId = is_numeric($tipeId) ? (int) $tipeId : $tipeId;
        }

        if ($tipeId !== null && $tipeId !== '') {
            $this->merge(['tipe_kamar_id' => $tipeId]);
        }

        if (array_key_exists('status', $all)) {
            $raw = trim((string) $all['status']);
            $normalized = match (mb_strtolower($raw)) {
                'maintenance', 'perawatan' => 'Maintenance',
                'aktif', 'active', 'available' => 'Aktif',
                default => $raw,
            };
            $this->merge(['status' => $normalized]);
        } elseif ($this->isMethod('post')) {
            $this->merge(['status' => 'Aktif']);
        }

        $nomor = $this->input('nomor_kamar');
        if (($this->input('nama') === null || $this->input('nama') === '') && $nomor !== null && $nomor !== '') {
            $this->merge(['nama' => 'Kamar '.trim((string) $nomor)]);
        }

        $harga = $this->input('harga');
        if (($harga === null || $harga === '') && $tipeId !== null && $tipeId !== '') {
            $hargaDasar = TipeKamar::query()->whereKey($tipeId)->value('harga_dasar');

            if ($hargaDasar !== null) {
                $this->merge(['harga' => $hargaDasar]);
            }
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $isStore = $this->isMethod('post');
        $required = $isStore ? 'required' : 'sometimes';

        /** @var Kamar|null $kamar */
        $kamar = $this->route('kamar');
        $ignoreId = $kamar?->id;

        return [
            'tipe_kamar_id' => [$required, 'integer', 'exists:tipe_kamar,id'],
            'nomor_kamar' => [$required, 'string', 'max:20', Rule::unique('kamar', 'nomor_kamar')->ignore($ignoreId)],
            'nama' => [$required, 'string', 'max:100'],
            'status' => [$required, Rule::in(['Aktif', 'Maintenance'])],
            'harga' => ['nullable', 'numeric', 'min:0'],
            'foto' => ['nullable'],
            'fasilitas' => ['sometimes', 'array'],
            'fasilitas.*' => ['nullable'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'tipe_kamar_id.required' => 'Tipe kamar wajib dipilih.',
            'tipe_kamar_id.exists' => 'Tipe kamar tidak ditemukan.',
            'nomor_kamar.required' => 'Nomor kamar wajib diisi.',
            'nomor_kamar.unique' => 'Nomor kamar sudah digunakan.',
            'nama.required' => 'Nama kamar wajib diisi.',
            'status.required' => 'Status wajib dipilih.',
            'status.in' => 'Status kamar tidak valid.',
            'harga.numeric' => 'Harga harus berupa angka.',
            'harga.min' => 'Harga tidak boleh negatif.',
        ];
    }
}
