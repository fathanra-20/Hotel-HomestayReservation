<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreRoomTypeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $roomTypeId = $this->route('roomType')?->room_type_id;
        $unique = 'unique:room_types,name'.($roomTypeId ? ','.$roomTypeId.',room_type_id' : '');

        return [
            'name' => ['required_without:tipeKamar', 'nullable', 'string', 'max:100', $unique],
            'tipeKamar' => ['required_without:name', 'nullable', 'string', 'max:100', $unique],
            'description' => ['nullable', 'string'],
            'price' => ['required_without:hargaPermalam', 'nullable', 'numeric', 'min:0'],
            'hargaPermalam' => ['required_without:price', 'nullable', 'numeric', 'min:0'],
            'capacity' => ['required', 'integer', 'min:1'],
            'image' => ['nullable', 'string'],
            'fasilitas' => ['nullable', 'array'],
            'facilities' => ['nullable', 'array'],
        ];
    }
}
