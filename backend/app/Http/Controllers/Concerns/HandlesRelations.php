<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Fasilitas;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

trait HandlesRelations
{
    /**
     * Resolve a mixed list of facility ids/names into facility ids.
     *
     * @param  array<int, mixed>  $items
     * @return array<int, int>
     */
    protected function resolveFasilitasIds(array $items): array
    {
        $ids = [];
        $missing = [];

        foreach ($items as $item) {
            if ($item === null || $item === '') {
                continue;
            }

            if (is_int($item) || (is_string($item) && ctype_digit($item))) {
                $ids[] = (int) $item;

                continue;
            }

            $name = trim((string) $item);
            $id = Fasilitas::query()
                ->whereRaw('LOWER(nama) = ?', [mb_strtolower($name)])
                ->value('id');

            if ($id === null) {
                $missing[] = $name;

                continue;
            }

            $ids[] = (int) $id;
        }

        $unique = array_values(array_unique($ids));

        if ($unique !== []) {
            $existing = Fasilitas::query()->whereKey($unique)->pluck('id')->all();
            $missingIds = array_diff($unique, $existing);

            if ($missingIds !== []) {
                $missing = array_merge($missing, $missingIds);
            }
        }

        if ($missing !== []) {
            throw ValidationException::withMessages([
                'fasilitas' => 'Fasilitas tidak ditemukan: '.implode(', ', array_unique($missing)).'.',
            ]);
        }

        return $unique;
    }

    /**
     * Return the stored path/URL for an image field, or null when it was not sent.
     */
    protected function resolveImage(Request $request, string $field): ?string
    {
        if ($request->hasFile($field)) {
            return $request->file($field)->store('uploads', 'public');
        }

        if ($request->exists($field)) {
            $value = $request->input($field);

            return $value === null ? null : (string) $value;
        }

        return null;
    }
}
