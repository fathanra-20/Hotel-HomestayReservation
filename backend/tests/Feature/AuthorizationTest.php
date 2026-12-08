<?php

namespace Tests\Feature;

use App\Models\Fasilitas;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthorizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_list_master_data(): void
    {
        $this->getJson('/api/kamar')->assertStatus(401);
        $this->getJson('/api/tipe-kamar')->assertStatus(401);
        $this->getJson('/api/fasilitas')->assertStatus(401);
    }

    public function test_customer_can_read_master_data(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_CUSTOMER]));

        $this->getJson('/api/kamar')->assertOk();
        $this->getJson('/api/tipe-kamar')->assertOk();
        $this->getJson('/api/fasilitas')->assertOk();
    }

    public function test_receptionist_can_read_but_cannot_write(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_RECEPTIONIST]));

        $this->getJson('/api/kamar')->assertOk();

        $this->postJson('/api/fasilitas', ['nama' => 'AC', 'ikon' => 'ac'])
            ->assertStatus(403);

        $this->postJson('/api/tipe-kamar', [
            'nama' => 'Suite',
            'harga_dasar' => 100000,
            'kapasitas' => 2,
        ])->assertStatus(403);
    }

    public function test_customer_cannot_write_master_data(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_CUSTOMER]));

        $this->postJson('/api/fasilitas', ['nama' => 'AC', 'ikon' => 'ac'])
            ->assertStatus(403);
    }

    public function test_admin_can_create_master_data(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));

        $this->postJson('/api/fasilitas', ['nama' => 'AC', 'ikon' => 'ac'])
            ->assertStatus(201);

        $tipe = $this->postJson('/api/tipe-kamar', [
            'nama' => 'Suite',
            'harga_dasar' => 100000,
            'kapasitas' => 2,
        ])->assertStatus(201);

        $this->postJson('/api/kamar', [
            'tipe_kamar_id' => $tipe->json('data.id'),
            'nomor_kamar' => '101',
            'nama' => 'Kamar 101',
            'status' => 'Aktif',
            'harga' => 100000,
        ])->assertStatus(201);
    }

    public function test_admin_can_delete_master_data(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));

        $fasilitas = Fasilitas::query()->create(['nama' => 'AC', 'ikon' => 'ac']);

        $this->deleteJson('/api/fasilitas/'.$fasilitas->id)->assertOk();

        $this->assertDatabaseMissing('fasilitas', ['id' => $fasilitas->id]);
    }
}
