<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'password' => static::$password ??= Hash::make('password'),
            'role' => User::ROLE_PELANGGAN,
            'phone' => fake()->numerify('08##########'),
        ];
    }

    public function pelanggan(): static
    {
        return $this->state(fn (array $attributes) => [
            'role' => User::ROLE_PELANGGAN,
        ]);
    }

    public function pengelola(): static
    {
        return $this->state(fn (array $attributes) => [
            'role' => User::ROLE_PENGELOLA,
        ]);
    }
}
