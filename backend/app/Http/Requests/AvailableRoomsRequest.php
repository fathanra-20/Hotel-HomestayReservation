<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AvailableRoomsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (! $this->filled('room_type_id')) {
            return;
        }

        $raw = trim((string) $this->input('room_type_id'));
        if ($raw === '' || strtolower($raw) === 'all') {
            $this->merge(['room_type_id' => null]);

            return;
        }

        if (preg_match('/\d+/', $raw, $matches)) {
            $this->merge(['room_type_id' => (int) $matches[0]]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'check_in' => ['required', 'date', 'after_or_equal:today'],
            'check_out' => ['required', 'date', 'after:check_in'],
            'guests' => ['nullable', 'integer', 'min:1'],
            'room_type_id' => ['nullable', 'integer', 'exists:room_types,room_type_id'],
        ];
    }
}
