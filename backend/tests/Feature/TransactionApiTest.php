<?php

namespace Tests\Feature;

use App\Models\Payment;
use App\Models\Reservation;
use App\Models\ReservationStatusLog;
use App\Models\Room;
use App\Models\RoomType;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TransactionApiTest extends TestCase
{
    use RefreshDatabase;

    private User $customer;
    private User $otherCustomer;
    private User $manager;
    private RoomType $roomType;
    private Room $room;

    protected function setUp(): void
    {
        parent::setUp();

        $this->customer = User::factory()->pelanggan()->create([
            'name' => 'Pelanggan Satu',
            'email' => 'pelanggan1@example.test',
        ]);

        $this->otherCustomer = User::factory()->pelanggan()->create([
            'name' => 'Pelanggan Dua',
            'email' => 'pelanggan2@example.test',
        ]);

        $this->manager = User::factory()->pengelola()->create([
            'name' => 'Pengelola Hotel',
            'email' => 'manager@example.test',
        ]);

        $this->roomType = RoomType::create([
            'name' => 'Deluxe',
            'description' => 'Kamar Deluxe',
            'price' => '500000.00',
            'capacity' => 2,
        ]);

        $this->room = Room::create([
            'room_type_id' => $this->roomType->room_type_id,
            'room_number' => '101',
            'name' => 'Kamar 101',
            'status' => Room::STATUS_AKTIF,
        ]);
    }

    private function createReservationForCustomer(
        User $customer,
        string $checkIn = '2026-12-20',
        string $checkOut = '2026-12-22',
        int $guestCount = 2,
    ): int {
        Sanctum::actingAs($customer);

        return (int) $this->postJson('/api/reservations', [
            'room_id' => $this->room->room_id,
            'check_in' => $checkIn,
            'check_out' => $checkOut,
            'guest_count' => $guestCount,
        ])->assertCreated()->json('data.reservation_id');
    }

    public function test_unauthenticated_requests_receive_401(): void
    {
        $this->getJson('/api/reservations')->assertUnauthorized();
        $this->postJson('/api/reservations', [])->assertUnauthorized();
        $this->getJson('/api/reservations/1')->assertUnauthorized();
        $this->postJson('/api/reservations/1/cancel')->assertUnauthorized();
        $this->postJson('/api/reservations/1/pay', [])->assertUnauthorized();
        $this->getJson('/api/manager/reservations')->assertUnauthorized();
        $this->postJson('/api/manager/reservations/1/confirm-cash')->assertUnauthorized();
        $this->postJson('/api/manager/reservations/1/check-in')->assertUnauthorized();
        $this->postJson('/api/manager/reservations/1/complete')->assertUnauthorized();
    }

    public function test_customer_can_create_reservation_with_backend_calculations(): void
    {
        Sanctum::actingAs($this->customer);

        $response = $this->postJson('/api/reservations', [
            'room_id' => $this->room->room_id,
            'check_in' => '2026-12-20',
            'check_out' => '2026-12-22',
            'guest_count' => 2,
            'total_price' => 1, // must be ignored
            'status' => 'confirmed', // must be ignored
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.status', Reservation::STATUS_PENDING)
            ->assertJsonPath('data.total_nights', 2)
            ->assertJsonPath('data.price_per_night', '500000.00')
            ->assertJsonPath('data.total_price', '1000000.00')
            ->assertJsonPath('data.user_id', $this->customer->user_id);

        $this->assertDatabaseHas('reservation_status_logs', [
            'reservation_id' => $response->json('data.reservation_id'),
            'old_status' => null,
            'new_status' => Reservation::STATUS_PENDING,
            'changed_by' => $this->customer->user_id,
        ]);
    }

    public function test_customer_cannot_access_or_cancel_another_customers_reservation(): void
    {
        $reservationId = $this->createReservationForCustomer($this->customer, '2026-12-20', '2026-12-22', 1);

        Sanctum::actingAs($this->otherCustomer);

        $this->getJson("/api/reservations/{$reservationId}")->assertForbidden();
        $this->postJson("/api/reservations/{$reservationId}/cancel")->assertForbidden();
        $this->postJson("/api/reservations/{$reservationId}/pay", ['method' => Payment::METHOD_QRIS])->assertForbidden();
    }

    public function test_customer_cannot_access_manager_endpoints(): void
    {
        Sanctum::actingAs($this->customer);

        $this->getJson('/api/manager/reservations')->assertForbidden();
    }

    public function test_pending_confirmed_and_checked_in_reservations_block_availability(): void
    {
        $reservationId = $this->createReservationForCustomer($this->customer);

        // Active pending blocks overlapping dates, but allows adjacent check-out/check-in boundary
        $this->getJson('/api/rooms/available?check_in=2026-12-21&check_out=2026-12-23')
            ->assertOk()
            ->assertJsonCount(0, 'data');
        $this->getJson('/api/rooms/available?check_in=2026-12-22&check_out=2026-12-24')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        Sanctum::actingAs($this->otherCustomer);
        $this->postJson('/api/reservations', [
            'room_id' => $this->room->room_id,
            'check_in' => '2026-12-21',
            'check_out' => '2026-12-23',
            'guest_count' => 1,
        ])->assertStatus(409);

        // Confirmed blocks availability
        Sanctum::actingAs($this->customer);
        $this->postJson("/api/reservations/{$reservationId}/pay", [
            'method' => Payment::METHOD_QRIS,
            'simulate_success' => true,
        ])->assertOk();

        $this->getJson('/api/rooms/available?check_in=2026-12-20&check_out=2026-12-22')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        // Checked-in blocks availability
        Sanctum::actingAs($this->manager);
        $this->postJson("/api/manager/reservations/{$reservationId}/check-in")->assertOk();

        $this->getJson('/api/rooms/available?check_in=2026-12-20&check_out=2026-12-22')
            ->assertOk()
            ->assertJsonCount(0, 'data');
    }

    public function test_failed_simulated_payment_leaves_reservation_pending(): void
    {
        $reservationId = $this->createReservationForCustomer($this->customer);

        $this->postJson("/api/reservations/{$reservationId}/pay", [
            'method' => Payment::METHOD_QRIS,
            'simulate_success' => false,
        ])->assertOk()
            ->assertJsonPath('data.status', Payment::STATUS_PENDING)
            ->assertJsonPath('data.paid_at', null);

        $this->assertDatabaseHas('reservations', [
            'reservation_id' => $reservationId,
            'status' => Reservation::STATUS_PENDING,
        ]);
    }

    public function test_transfer_payment_confirms_reservation_and_handles_idempotency(): void
    {
        $reservationId = $this->createReservationForCustomer($this->customer);

        $pay1 = $this->postJson("/api/reservations/{$reservationId}/pay", [
            'method' => Payment::METHOD_TRANSFER,
            'simulate_success' => true,
        ])->assertOk()
            ->assertJsonPath('data.method', Payment::METHOD_TRANSFER)
            ->assertJsonPath('data.status', Payment::STATUS_PAID);

        $pay2 = $this->postJson("/api/reservations/{$reservationId}/pay", [
            'method' => Payment::METHOD_TRANSFER,
            'simulate_success' => true,
        ])->assertOk();

        $this->assertSame($pay1->json('data.payment_id'), $pay2->json('data.payment_id'));
        $this->assertSame(1, Payment::where('reservation_id', $reservationId)->count());
        $this->assertSame(
            1,
            ReservationStatusLog::where('reservation_id', $reservationId)
                ->where('new_status', Reservation::STATUS_CONFIRMED)
                ->count()
        );
    }

    public function test_qris_payment_and_full_refund_on_cancel(): void
    {
        $reservationId = $this->createReservationForCustomer($this->customer);

        $this->postJson("/api/reservations/{$reservationId}/pay", [
            'method' => Payment::METHOD_QRIS,
            'simulate_success' => true,
        ])->assertOk()->assertJsonPath('data.status', Payment::STATUS_PAID);

        $this->postJson("/api/reservations/{$reservationId}/cancel")
            ->assertOk()
            ->assertJsonPath('data.status', Reservation::STATUS_CANCELLED)
            ->assertJsonPath('data.payment.status', Payment::STATUS_REFUNDED);
    }

    public function test_cash_payment_and_manager_lifecycle(): void
    {
        $reservationId = $this->createReservationForCustomer($this->customer);

        $this->postJson("/api/reservations/{$reservationId}/pay", [
            'method' => Payment::METHOD_TUNAI,
        ])->assertOk()->assertJsonPath('data.status', Payment::STATUS_PENDING);

        Sanctum::actingAs($this->manager);

        $this->postJson("/api/manager/reservations/{$reservationId}/confirm-cash")
            ->assertOk()
            ->assertJsonPath('data.status', Payment::STATUS_PAID);

        $this->postJson("/api/manager/reservations/{$reservationId}/check-in")
            ->assertOk()
            ->assertJsonPath('data.status', Reservation::STATUS_CHECKED_IN);

        $this->postJson("/api/manager/reservations/{$reservationId}/cancel")->assertStatus(409);

        $this->postJson("/api/manager/reservations/{$reservationId}/complete")
            ->assertOk()
            ->assertJsonPath('data.status', Reservation::STATUS_COMPLETED);
    }

    public function test_cash_payment_cannot_be_confirmed_after_deadline(): void
    {
        $reservationId = $this->createReservationForCustomer($this->customer);

        $this->postJson("/api/reservations/{$reservationId}/pay", [
            'method' => Payment::METHOD_TUNAI,
        ])->assertOk();

        Reservation::where('reservation_id', $reservationId)
            ->update(['payment_deadline' => Carbon::now()->subMinute()]);

        Sanctum::actingAs($this->manager);

        $this->postJson("/api/manager/reservations/{$reservationId}/confirm-cash")->assertStatus(409);

        $this->assertDatabaseHas('reservations', [
            'reservation_id' => $reservationId,
            'status' => Reservation::STATUS_CANCELLED,
        ]);

        $this->assertDatabaseHas('payments', [
            'reservation_id' => $reservationId,
            'status' => Payment::STATUS_PENDING,
        ]);

        $this->assertDatabaseHas('reservation_status_logs', [
            'reservation_id' => $reservationId,
            'old_status' => Reservation::STATUS_PENDING,
            'new_status' => Reservation::STATUS_CANCELLED,
            'changed_by' => null,
        ]);
    }

    public function test_expired_pending_reservation_does_not_block_new_booking_and_triggers_lazy_expiration_on_reads(): void
    {
        $expiredId = $this->createReservationForCustomer($this->customer);

        Reservation::where('reservation_id', $expiredId)
            ->update(['payment_deadline' => Carbon::now()->subMinute()]);

        // Expired pending reservation must not block availability or a new booking before status update
        $this->getJson('/api/rooms/available?check_in=2026-12-20&check_out=2026-12-22')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $newBookingId = $this->createReservationForCustomer($this->otherCustomer);
        $this->assertNotSame($expiredId, $newBookingId);

        // Reading reservation detail triggers lazy expiration
        Sanctum::actingAs($this->customer);
        $this->getJson("/api/reservations/{$expiredId}")
            ->assertOk()
            ->assertJsonPath('data.status', Reservation::STATUS_CANCELLED);

        $this->assertDatabaseHas('reservation_status_logs', [
            'reservation_id' => $expiredId,
            'old_status' => Reservation::STATUS_PENDING,
            'new_status' => Reservation::STATUS_CANCELLED,
            'changed_by' => null,
        ]);

        // Manager reservation list read also triggers lazy expiration on overdue pending items
        Reservation::where('reservation_id', $newBookingId)
            ->update(['payment_deadline' => Carbon::now()->subMinute()]);

        Sanctum::actingAs($this->manager);
        $this->getJson('/api/manager/reservations')
            ->assertOk();

        $this->assertDatabaseHas('reservations', [
            'reservation_id' => $newBookingId,
            'status' => Reservation::STATUS_CANCELLED,
        ]);

        $this->assertDatabaseHas('reservation_status_logs', [
            'reservation_id' => $newBookingId,
            'old_status' => Reservation::STATUS_PENDING,
            'new_status' => Reservation::STATUS_CANCELLED,
            'changed_by' => null,
        ]);
    }
}
