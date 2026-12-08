<?php

namespace Tests\Feature;

use App\Models\Fasilitas;
use App\Models\Kamar;
use App\Models\TipeKamar;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class FasilitasTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));
    }

    public function test_store_accepts_frontend_aliases(): void
    {
        $this->postJson('/api/fasilitas', [
            'name' => 'Ocean View',
            'icon' => 'ocean-view',
        ])->assertStatus(201)
            ->assertJsonPath('data.nama', 'Ocean View')
            ->assertJsonPath('data.ikon', 'ocean-view');

        $this->assertDatabaseHas('fasilitas', ['nama' => 'Ocean View', 'ikon' => 'ocean-view']);
    }

    public function test_store_rejects_duplicate_name(): void
    {
        Fasilitas::query()->create(['nama' => 'Wi-Fi', 'ikon' => 'wifi']);

        $this->postJson('/api/fasilitas', ['nama' => 'Wi-Fi', 'ikon' => 'wifi'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['nama']);
    }

    public function test_update_assigns_room_types(): void
    {
        $fasilitas = Fasilitas::query()->create(['nama' => 'Wi-Fi', 'ikon' => 'wifi']);
        $tipe = TipeKamar::query()->create(['nama' => 'Deluxe', 'harga_dasar' => 100000, 'kapasitas' => 2]);

        $this->patchJson('/api/fasilitas/'.$fasilitas->id, [
            'tipe_kamar_ids' => [$tipe->id],
        ])->assertOk();

        $this->assertDatabaseHas('fasilitas_tipe_kamar', [
            'fasilitas_id' => $fasilitas->id,
            'tipe_kamar_id' => $tipe->id,
        ]);
    }

    public function test_delete_detaches_relations_without_removing_rooms(): void
    {
        $fasilitas = Fasilitas::query()->create(['nama' => 'Wi-Fi', 'ikon' => 'wifi']);
        $tipe = TipeKamar::query()->create(['nama' => 'Deluxe', 'harga_dasar' => 100000, 'kapasitas' => 2]);
        $kamar = Kamar::query()->create([
            'tipe_kamar_id' => $tipe->id,
            'nomor_kamar' => '101',
            'nama' => 'Kamar 101',
            'status' => 'Aktif',
        ]);

        $tipe->fasilitas()->attach($fasilitas->id);
        $kamar->fasilitas()->attach($fasilitas->id);

        $this->deleteJson('/api/fasilitas/'.$fasilitas->id)->assertOk();

        $this->assertDatabaseMissing('fasilitas', ['id' => $fasilitas->id]);
        $this->assertDatabaseMissing('fasilitas_kamar', ['fasilitas_id' => $fasilitas->id]);
        $this->assertDatabaseMissing('fasilitas_tipe_kamar', ['fasilitas_id' => $fasilitas->id]);
        $this->assertDatabaseHas('kamar', ['id' => $kamar->id]);
    }
}
