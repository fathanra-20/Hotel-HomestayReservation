<?php

namespace Tests\Feature;

use App\Models\Fasilitas;
use App\Models\Kamar;
use App\Models\TipeKamar;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class KamarTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));
    }

    public function test_store_accepts_frontend_aliases(): void
    {
        $tipe = TipeKamar::query()->create([
            'nama' => 'Deluxe Suite',
            'harga_dasar' => 1450000,
            'kapasitas' => 2,
        ]);
        Fasilitas::query()->create(['nama' => 'Wi-Fi', 'ikon' => 'wifi']);

        $response = $this->postJson('/api/kamar', [
            'nomorKamar' => 'HC-403',
            'name' => 'Rise Heritage Suite',
            'tipeKamar' => 'Deluxe Suite',
            'status' => 'maintenance',
            'hargaPermalam' => 1450000,
            'fasilitas' => ['Wi-Fi'],
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.nomor_kamar', 'HC-403')
            ->assertJsonPath('data.nama', 'Rise Heritage Suite')
            ->assertJsonPath('data.status', 'Maintenance')
            ->assertJsonPath('data.tipe_kamar_id', $tipe->id)
            ->assertJsonCount(1, 'data.fasilitas');

        $this->assertDatabaseHas('kamar', [
            'nomor_kamar' => 'HC-403',
            'tipe_kamar_id' => $tipe->id,
            'status' => 'Maintenance',
        ]);
    }

    public function test_derives_price_from_room_type_when_missing(): void
    {
        TipeKamar::query()->create([
            'nama' => 'Villa',
            'harga_dasar' => 2450000,
            'kapasitas' => 3,
        ]);

        $response = $this->postJson('/api/kamar', [
            'nomor_kamar' => 'SV-101',
            'tipe_kamar' => 'Villa',
            'status' => 'Aktif',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.harga', 2450000);

        $this->assertDatabaseHas('kamar', ['nomor_kamar' => 'SV-101', 'harga' => 2450000]);
    }

    public function test_store_rejects_duplicate_room_number(): void
    {
        $tipe = TipeKamar::query()->create(['nama' => 'Deluxe', 'harga_dasar' => 100000, 'kapasitas' => 2]);

        Kamar::query()->create([
            'tipe_kamar_id' => $tipe->id,
            'nomor_kamar' => '101',
            'nama' => 'Kamar 101',
            'status' => 'Aktif',
        ]);

        $this->postJson('/api/kamar', [
            'nomor_kamar' => '101',
            'tipe_kamar_id' => $tipe->id,
            'nama' => 'Kamar Lain',
            'status' => 'Aktif',
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['nomor_kamar']);
    }

    public function test_store_rejects_unknown_room_type(): void
    {
        $this->postJson('/api/kamar', [
            'nomor_kamar' => '101',
            'tipeKamar' => 'Tipe Fiktif',
            'nama' => 'Kamar 101',
            'status' => 'Aktif',
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['tipe_kamar_id']);
    }

    public function test_index_supports_search_and_filters(): void
    {
        $deluxe = TipeKamar::query()->create(['nama' => 'Deluxe', 'harga_dasar' => 100000, 'kapasitas' => 2]);
        $villa = TipeKamar::query()->create(['nama' => 'Villa', 'harga_dasar' => 200000, 'kapasitas' => 3]);

        Kamar::query()->create(['tipe_kamar_id' => $deluxe->id, 'nomor_kamar' => '101', 'nama' => 'Kamar 101', 'status' => 'Aktif']);
        Kamar::query()->create(['tipe_kamar_id' => $villa->id, 'nomor_kamar' => '201', 'nama' => 'Kamar 201', 'status' => 'Maintenance']);

        $this->getJson('/api/kamar?search=201')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.nomor_kamar', '201');

        $this->getJson('/api/kamar?status=Maintenance&tipe_kamar=Villa')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.nomor_kamar', '201');
    }

    public function test_delete_removes_pivot_rows_but_keeps_facilities(): void
    {
        $tipe = TipeKamar::query()->create(['nama' => 'Deluxe', 'harga_dasar' => 100000, 'kapasitas' => 2]);
        $fasilitas = Fasilitas::query()->create(['nama' => 'Wi-Fi', 'ikon' => 'wifi']);
        $kamar = Kamar::query()->create([
            'tipe_kamar_id' => $tipe->id,
            'nomor_kamar' => '101',
            'nama' => 'Kamar 101',
            'status' => 'Aktif',
        ]);
        $kamar->fasilitas()->attach($fasilitas->id);

        $this->deleteJson('/api/kamar/'.$kamar->id)->assertOk();

        $this->assertDatabaseMissing('kamar', ['id' => $kamar->id]);
        $this->assertDatabaseMissing('fasilitas_kamar', ['kamar_id' => $kamar->id]);
        $this->assertDatabaseHas('fasilitas', ['id' => $fasilitas->id]);
    }
}
