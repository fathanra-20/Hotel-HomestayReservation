<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreRoomRequest extends FormRequest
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
        $roomId = $this->route('room')?->room_id;
        $unique = 'unique:rooms,room_number'.($roomId ? ','.$roomId.',room_id' : '');

        return [
            'room_type_id' => ['required', 'integer', 'exists:room_types,room_type_id'],
            'room_number' => ['required_without:nomorKamar', 'nullable', 'string', 'max:20', $unique],
            'nomorKamar' => ['required_without:room_number', 'nullable', 'string', 'max:20', $unique],
            'name' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'string', 'max:20'],
            'image' => ['nullable', 'string'],
            'foto' => ['nullable', 'string'],
        ];
    }
}
