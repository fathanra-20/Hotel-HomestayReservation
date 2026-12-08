<?php

namespace App\Http\Requests\Concerns;

trait ResolvesAliases
{
    /**
     * Merge alias input keys into their canonical keys when the canonical key is empty.
     *
     * @param  array<string, array<int, string>>  $map  canonical => [aliases]
     */
    protected function mapAliases(array $map): void
    {
        $all = $this->all();
        $merged = [];

        foreach ($map as $canonical => $aliases) {
            $canonicalValue = $all[$canonical] ?? null;

            if ($canonicalValue !== null && $canonicalValue !== '') {
                continue;
            }

            foreach ($aliases as $alias) {
                $value = $all[$alias] ?? null;

                if ($value !== null && $value !== '') {
                    $merged[$canonical] = $value;
                    break;
                }
            }
        }

        if ($merged !== []) {
            $this->merge($merged);
        }
    }
}
