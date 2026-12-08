<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\ResolvesAliases;
use App\Models\Fasilitas;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class FasilitasRequest extends FormRequest
{
    use ResolvesAliases;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->mapAliases([
            'nama' => ['name'],
            'ikon' => ['icon'],
            'deskripsi' => ['description'],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $isStore = $this->isMethod('post');
        $required = $isStore ? 'required' : 'sometimes';

        /** @var Fasilitas|null $fasilitas */
        $fasilitas = $this->route('fasilitas');
        $ignoreId = $fasilitas?->id;

        return [
            'nama' => [$required, 'string', 'max:100', Rule::unique('fasilitas', 'nama')->ignore($ignoreId)],
            'ikon' => [$required, 'string', 'max:100'],
            'deskripsi' => ['nullable', 'string'],
            'tipe_kamar_ids' => ['sometimes', 'array'],
            'tipe_kamar_ids.*' => ['integer', 'exists:tipe_kamar,id'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'nama.required' => 'Nama fasilitas wajib diisi.',
            'nama.unique' => 'Nama fasilitas sudah digunakan.',
            'ikon.required' => 'Ikon wajib dipilih.',
            'tipe_kamar_ids.*.exists' => 'Tipe kamar yang dipilih tidak ditemukan.',
        ];
    }
}
