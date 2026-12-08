<?php

namespace Tests\Feature;

use App\Models\Fasilitas;
use App\Models\Kamar;
use App\Models\TipeKamar;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TipeKamarTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));
    }

    public function test_index_returns_paginated_envelope(): void
    {
        foreach (['Deluxe', 'Suite', 'Villa'] as $nama) {
            TipeKamar::query()->create([
                'nama' => $nama,
                'harga_dasar' => 100000,
                'kapasitas' => 2,
            ]);
        }

        $response = $this->getJson('/api/tipe-kamar?per_page=2');

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.total', 3)
            ->assertJsonPath('meta.per_page', 2)
            ->assertJsonPath('meta.last_page', 2);
    }

    public function test_store_accepts_frontend_aliases_and_facilities(): void
    {
        $wifi = Fasilitas::query()->create(['nama' => 'Wi-Fi', 'ikon' => 'wifi']);

        $response = $this->postJson('/api/tipe-kamar', [
            'tipeKamar' => 'Deluxe Suite',
            'hargaPermalam' => 1450000,
            'capacity' => 2,
            'description' => 'Kamar nyaman.',
            'fasilitas' => ['Wi-Fi'],
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.nama', 'Deluxe Suite')
            ->assertJsonPath('data.harga_dasar', 1450000)
            ->assertJsonPath('data.kapasitas', 2)
            ->assertJsonCount(1, 'data.fasilitas');

        $this->assertDatabaseHas('tipe_kamar', ['nama' => 'Deluxe Suite']);
        $this->assertDatabaseHas('fasilitas_tipe_kamar', [
            'fasilitas_id' => $wifi->id,
            'tipe_kamar_id' => $response->json('data.id'),
        ]);
    }

    public function test_store_rejects_duplicate_name(): void
    {
        TipeKamar::query()->create(['nama' => 'Deluxe', 'harga_dasar' => 100000, 'kapasitas' => 2]);

        $this->postJson('/api/tipe-kamar', [
            'nama' => 'Deluxe',
            'harga_dasar' => 100000,
            'kapasitas' => 2,
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['nama']);
    }

    public function test_store_rejects_unknown_facility_name(): void
    {
        $this->postJson('/api/tipe-kamar', [
            'nama' => 'Suite',
            'harga_dasar' => 100000,
            'kapasitas' => 2,
            'fasilitas' => ['Fasilitas Fiktif'],
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['fasilitas']);
    }

    public function test_update_changes_fields(): void
    {
        $tipe = TipeKamar::query()->create([
            'nama' => 'Deluxe',
            'harga_dasar' => 100000,
            'kapasitas' => 2,
        ]);

        $this->patchJson('/api/tipe-kamar/'.$tipe->id, [
            'hargaPermalam' => 200000,
            'capacity' => 3,
        ])->assertOk()
            ->assertJsonPath('data.harga_dasar', 200000)
            ->assertJsonPath('data.kapasitas', 3);
    }

    public function test_delete_is_blocked_when_used_by_room(): void
    {
        $tipe = TipeKamar::query()->create([
            'nama' => 'Deluxe',
            'harga_dasar' => 100000,
            'kapasitas' => 2,
        ]);

        Kamar::query()->create([
            'tipe_kamar_id' => $tipe->id,
            'nomor_kamar' => '101',
            'nama' => 'Kamar 101',
            'status' => 'Aktif',
        ]);

        $this->deleteJson('/api/tipe-kamar/'.$tipe->id)
            ->assertStatus(409)
            ->assertJsonPath('success', false);

        $this->assertDatabaseHas('tipe_kamar', ['id' => $tipe->id]);
    }

    public function test_delete_succeeds_when_unused(): void
    {
        $tipe = TipeKamar::query()->create([
            'nama' => 'Deluxe',
            'harga_dasar' => 100000,
            'kapasitas' => 2,
        ]);

        $this->deleteJson('/api/tipe-kamar/'.$tipe->id)->assertOk();

        $this->assertDatabaseMissing('tipe_kamar', ['id' => $tipe->id]);
    }
}
