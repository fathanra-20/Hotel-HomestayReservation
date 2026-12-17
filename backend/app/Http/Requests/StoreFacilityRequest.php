<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreFacilityRequest extends FormRequest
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
        $facilityId = $this->route('facility')?->facility_id;

        return [
            'name' => ['required', 'string', 'max:100', 'unique:facilities,name'.($facilityId ? ','.$facilityId.',facility_id' : '')],
            'icon' => ['nullable', 'string', 'max:100'],
        ];
    }
}
