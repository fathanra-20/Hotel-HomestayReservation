<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\ResolvesAliases;
use App\Models\TipeKamar;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TipeKamarRequest extends FormRequest
{
    use ResolvesAliases;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->mapAliases([
            'nama' => ['tipeKamar', 'name'],
            'harga_dasar' => ['hargaPermalam', 'price_per_night', 'price'],
            'deskripsi' => ['description'],
            'kapasitas' => ['capacity'],
            'gambar' => ['image'],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $isStore = $this->isMethod('post');
        $required = $isStore ? 'required' : 'sometimes';

        /** @var TipeKamar|null $tipeKamar */
        $tipeKamar = $this->route('tipeKamar');
        $ignoreId = $tipeKamar?->id;

        return [
            'nama' => [$required, 'string', 'max:100', Rule::unique('tipe_kamar', 'nama')->ignore($ignoreId)],
            'deskripsi' => ['nullable', 'string'],
            'harga_dasar' => [$required, 'numeric', 'min:0'],
            'kapasitas' => [$required, 'integer', 'min:1'],
            'gambar' => ['nullable'],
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
            'nama.required' => 'Tipe kamar wajib diisi.',
            'nama.unique' => 'Nama tipe kamar sudah digunakan.',
            'harga_dasar.required' => 'Harga per malam wajib diisi.',
            'harga_dasar.numeric' => 'Harga per malam harus berupa angka.',
            'harga_dasar.min' => 'Harga harus lebih dari 0.',
            'kapasitas.required' => 'Kapasitas tamu wajib diisi.',
            'kapasitas.min' => 'Kapasitas tamu harus lebih dari 0.',
        ];
    }
}
