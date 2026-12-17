<?php

namespace Tests\Feature;

use App\Models\Payment;
use App\Models\Reservation;
use App\Models\ReservationStatusLog;
use App\Models\Room;
use App\Models\RoomType;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\Process\Process;
use Tests\TestCase;

class MidtransPaymentFlowTest extends TestCase
{
    private const TEST_DATABASE = 'hotel_homestay_testing';

    private const SIGNATURE_SECRET = 'test-notification-signature-only';

    private const SERVER_KEY = 'test-server-key-only';

    private const CLIENT_KEY = 'test-client-key-only';

    private const MERCHANT_ID = 'TEST-MERCHANT';

    private const WEBHOOK_DELAY_TRIGGER = 'midtrans_test_webhook_delay';

    private RoomType $roomType;

    protected function setUp(): void
    {
        parent::setUp();

        $connection = DB::connection();
        if (! in_array($connection->getDriverName(), ['mysql', 'mariadb'], true)) {
            $this->markTestSkipped('Midtrans database integration tests require MariaDB; SQLite is not a concurrency-capable substitute.');
        }

        if ($connection->getDatabaseName() !== self::TEST_DATABASE) {
            $this->markTestSkipped('Tests may only migrate the explicitly named hotel_homestay_testing database.');
        }

        $version = (string) DB::selectOne('SELECT VERSION() AS version')->version;
        if (! str_contains(strtolower($version), 'mariadb')) {
            $this->markTestSkipped('Midtrans flow tests are configured for MariaDB.');
        }

        config([
            'services.payment.driver' => 'midtrans',
            'midtrans.server_key' => self::SERVER_KEY,
            'midtrans.client_key' => self::CLIENT_KEY,
            'midtrans.signature_key' => self::SIGNATURE_SECRET,
            'midtrans.merchant_id' => self::MERCHANT_ID,
            'midtrans.is_production' => false,
        ]);

        // The connection is guarded by its exact test-only database name above.
        Artisan::call('migrate:fresh', ['--force' => true]);

        $this->roomType = RoomType::create([
            'name' => 'Midtrans Test '.Str::upper(Str::random(8)),
            'price' => 100000,
            'capacity' => 4,
        ]);
    }

    public function test_public_config_exposes_only_the_matching_client_configuration(): void
    {
        $response = $this->getJson('/api/payments/midtrans/config');

        $response->assertOk()
            ->assertJsonPath('data.enabled', true)
            ->assertJsonPath('data.environment', 'sandbox')
            ->assertJsonPath('data.client_key', self::CLIENT_KEY)
            ->assertJsonPath('data.snap_url', 'https://app.sandbox.midtrans.com/snap/snap.js')
            ->assertDontSee(self::SERVER_KEY);
    }

    public function test_snap_token_response_contract_is_persisted_and_midtrans_io_is_outside_transaction(): void
    {
        [$user, $reservation, $payment] = $this->makeBooking('simulated');
        $transactionLevelDuringRequest = null;

        \Illuminate\Support\Facades\Http::fake(function (\Illuminate\Http\Client\Request $request) use (&$transactionLevelDuringRequest) {
            $transactionLevelDuringRequest = DB::connection()->transactionLevel();

            return \Illuminate\Support\Facades\Http::response([
                'token' => 'snap-token-test',
                'redirect_url' => 'https://app.sandbox.midtrans.com/snap/v2/vtweb/test',
            ], 201);
        });

        $response = $this->actingAs($user, 'sanctum')->postJson(
            "/api/reservations/{$reservation->reservation_id}/pay",
            ['method' => 'card'],
        );

        $response->assertOk()
            ->assertJsonPath('data.reservation.status', 'pending')
            ->assertJsonPath('data.payment.status', 'pending')
            ->assertJsonPath('data.checkout.gateway', 'midtrans')
            ->assertJsonPath('data.checkout.order_id', $payment->payment_code)
            ->assertJsonPath('data.checkout.snap_token', 'snap-token-test')
            ->assertJsonPath('data.checkout.redirect_url', 'https://app.sandbox.midtrans.com/snap/v2/vtweb/test')
            ->assertDontSee(self::SERVER_KEY);

        $this->assertSame(0, $transactionLevelDuringRequest);
        $this->assertDatabaseHas('payments', [
            'payment_id' => $payment->payment_id,
            'gateway' => 'midtrans',
            'midtrans_order_id' => $payment->payment_code,
            'snap_token' => 'snap-token-test',
            'status' => 'pending',
        ]);
        $this->assertDatabaseHas('reservations', [
            'reservation_id' => $reservation->reservation_id,
            'status' => 'pending',
        ]);

        \Illuminate\Support\Facades\Http::assertSent(function (\Illuminate\Http\Client\Request $request) use ($payment) {
            return str_ends_with($request->url(), '/snap/v1/transactions')
                && $request->hasHeader('Authorization', 'Basic '.base64_encode(self::SERVER_KEY.':'))
                && $request['transaction_details']['order_id'] === $payment->payment_code
                && $request['transaction_details']['gross_amount'] === 111000
                && $request['enabled_payments'] === ['credit_card'];
        });
    }

    public function test_repeated_pay_request_reuses_the_saved_snap_token(): void
    {
        [$user, $reservation] = $this->makeBooking('simulated');
        \Illuminate\Support\Facades\Http::fake([
            '*' => \Illuminate\Support\Facades\Http::response(['token' => 'same-snap-token', 'redirect_url' => 'https://sandbox.example.test'], 201),
        ]);

        $first = $this->actingAs($user, 'sanctum')->postJson(
            "/api/reservations/{$reservation->reservation_id}/pay",
            ['method' => 'transfer'],
        );
        $second = $this->actingAs($user, 'sanctum')->postJson(
            "/api/reservations/{$reservation->reservation_id}/pay",
            ['method' => 'card'],
        );

        $first->assertOk()->assertJsonPath('data.checkout.snap_token', 'same-snap-token');
        $second->assertOk()->assertJsonPath('data.checkout.snap_token', 'same-snap-token');
        \Illuminate\Support\Facades\Http::assertSentCount(1);
    }

    public function test_gateway_failure_leaves_payment_pending_and_does_not_confirm_reservation(): void
    {
        [$user, $reservation, $payment] = $this->makeBooking('simulated');
        \Illuminate\Support\Facades\Http::fake([
            '*' => \Illuminate\Support\Facades\Http::response(['error_messages' => ['sandbox unavailable']], 503),
        ]);

        $response = $this->actingAs($user, 'sanctum')->postJson(
            "/api/reservations/{$reservation->reservation_id}/pay",
            ['method' => 'transfer'],
        );

        $response->assertStatus(502);
        $this->assertDatabaseHas('payments', ['payment_id' => $payment->payment_id, 'status' => 'pending']);
        $this->assertDatabaseHas('reservations', ['reservation_id' => $reservation->reservation_id, 'status' => 'pending']);
    }

    public function test_invalid_webhook_signature_is_rejected_without_state_change(): void
    {
        [, $reservation, $payment] = $this->makeBooking();
        $payload = $this->notification($payment, 'settlement');
        $payload['signature_key'] = str_repeat('0', 128);

        $this->postJson('/api/payments/midtrans/notification', $payload)->assertUnauthorized();
        $this->assertDatabaseHas('payments', ['payment_id' => $payment->payment_id, 'status' => 'pending']);
        $this->assertDatabaseHas('reservations', ['reservation_id' => $reservation->reservation_id, 'status' => 'pending']);
    }

    public function test_valid_settlement_updates_payment_and_confirms_pending_reservation(): void
    {
        [, $reservation, $payment] = $this->makeBooking();

        $this->postJson('/api/payments/midtrans/notification', $this->notification($payment, 'settlement'))
            ->assertOk();

        $this->assertDatabaseHas('payments', [
            'payment_id' => $payment->payment_id,
            'status' => 'paid',
            'gateway_status' => 'settlement',
        ]);
        $this->assertDatabaseHas('reservations', [
            'reservation_id' => $reservation->reservation_id,
            'status' => 'confirmed',
        ]);
    }

    public function test_pending_notification_never_confirms_reservation(): void
    {
        [, $reservation, $payment] = $this->makeBooking();

        $this->postJson('/api/payments/midtrans/notification', $this->notification($payment, 'pending'))
            ->assertOk();

        $this->assertDatabaseHas('payments', ['payment_id' => $payment->payment_id, 'status' => 'pending']);
        $this->assertDatabaseHas('reservations', ['reservation_id' => $reservation->reservation_id, 'status' => 'pending']);
    }

    public function test_deny_cancel_and_expire_release_pending_reservations_consistently(): void
    {
        foreach ([['deny', 'failed'], ['cancel', 'cancelled'], ['expire', 'expired']] as [$gatewayStatus, $expectedPaymentStatus]) {
            [, $reservation, $payment] = $this->makeBooking();
            $this->postJson('/api/payments/midtrans/notification', $this->notification($payment, $gatewayStatus))
                ->assertOk();

            $this->assertDatabaseHas('payments', ['payment_id' => $payment->payment_id, 'status' => $expectedPaymentStatus]);
            $this->assertDatabaseHas('reservations', ['reservation_id' => $reservation->reservation_id, 'status' => 'cancelled']);
        }
    }

    public function test_duplicate_settlement_notification_is_idempotent(): void
    {
        [, $reservation, $payment] = $this->makeBooking();
        $payload = $this->notification($payment, 'settlement');

        $this->postJson('/api/payments/midtrans/notification', $payload)->assertOk();
        $this->postJson('/api/payments/midtrans/notification', $payload)->assertOk();

        $this->assertSame(1, ReservationStatusLog::where('reservation_id', $reservation->reservation_id)->count());
        $this->assertDatabaseHas('payments', ['payment_id' => $payment->payment_id, 'status' => 'paid']);
    }

    public function test_local_pending_reservation_cancellation_cancels_its_pending_payment(): void
    {
        [$user, $reservation, $payment] = $this->makeBooking();

        $this->actingAs($user, 'sanctum')
            ->patchJson("/api/reservations/{$reservation->reservation_id}/cancel")
            ->assertOk();

        $this->assertDatabaseHas('payments', ['payment_id' => $payment->payment_id, 'status' => 'cancelled']);
        $this->assertDatabaseHas('reservations', ['reservation_id' => $reservation->reservation_id, 'status' => 'cancelled']);
    }

    public function test_midtrans_refund_request_runs_after_reservation_transaction_commits(): void
    {
        [$user, $reservation, $payment] = $this->makeBooking('midtrans', 'confirmed', 'paid');
        $transactionLevelDuringRefund = null;
        \Illuminate\Support\Facades\Http::fake(function (\Illuminate\Http\Client\Request $request) use (&$transactionLevelDuringRefund) {
            $transactionLevelDuringRefund = DB::connection()->transactionLevel();

            return \Illuminate\Support\Facades\Http::response(['refund_key' => 'REF-'.$request->url()], 200);
        });

        $this->actingAs($user, 'sanctum')
            ->patchJson("/api/reservations/{$reservation->reservation_id}/cancel")
            ->assertOk();

        $this->assertSame(0, $transactionLevelDuringRefund);
        $this->assertDatabaseHas('payments', ['payment_id' => $payment->payment_id, 'status' => 'refunded']);
        $this->assertDatabaseHas('reservations', ['reservation_id' => $reservation->reservation_id, 'status' => 'cancelled']);
    }

    public function test_late_settlement_does_not_reactivate_an_expired_reservation(): void
    {
        [, $reservation, $payment] = $this->makeBooking();

        $this->postJson('/api/payments/midtrans/notification', $this->notification($payment, 'expire'))->assertOk();
        $this->postJson('/api/payments/midtrans/notification', $this->notification($payment, 'settlement'))->assertOk();

        $this->assertDatabaseHas('payments', ['payment_id' => $payment->payment_id, 'status' => 'paid']);
        $this->assertDatabaseHas('reservations', ['reservation_id' => $reservation->reservation_id, 'status' => 'cancelled']);
        $this->assertSame(1, ReservationStatusLog::where('reservation_id', $reservation->reservation_id)->count());
    }

    public function test_webhook_rejects_gross_amount_mismatch(): void
    {
        [, $reservation, $payment] = $this->makeBooking();
        $payload = $this->notification($payment, 'settlement');
        $payload['gross_amount'] = '1.00';
        $payload['signature_key'] = $this->signature($payload);

        $this->postJson('/api/payments/midtrans/notification', $payload)->assertUnprocessable();
        $this->assertDatabaseHas('payments', ['payment_id' => $payment->payment_id, 'status' => 'pending']);
        $this->assertDatabaseHas('reservations', ['reservation_id' => $reservation->reservation_id, 'status' => 'pending']);
    }

    public function test_authenticated_status_check_uses_provider_response_as_authoritative(): void
    {
        [$user, $reservation, $payment] = $this->makeBooking();
        $transactionLevelDuringRequest = null;
        \Illuminate\Support\Facades\Http::fake(function (\Illuminate\Http\Client\Request $request) use (&$transactionLevelDuringRequest, $payment) {
            $transactionLevelDuringRequest = DB::connection()->transactionLevel();

            return \Illuminate\Support\Facades\Http::response([
                'order_id' => $payment->payment_code,
                'transaction_status' => 'settlement',
                'status_code' => '200',
                'gross_amount' => '111000.00',
                'fraud_status' => 'accept',
                'currency' => 'IDR',
            ], 200);
        });

        $response = $this->actingAs($user, 'sanctum')->getJson('/api/payments/midtrans/status/'.$payment->payment_code);

        $response->assertOk()
            ->assertJsonPath('data.payment.status', 'paid')
            ->assertJsonPath('data.reservation.status', 'confirmed')
            ->assertJsonPath('data.gateway_reachable', true);

        $this->assertSame(0, $transactionLevelDuringRequest);
        $this->assertDatabaseHas('reservations', ['reservation_id' => $reservation->reservation_id, 'status' => 'confirmed']);
    }

    public function test_two_concurrent_duplicate_webhooks_are_safe(): void
    {
        [, $reservation, $payment] = $this->makeBooking();
        $payload = $this->notification($payment, 'settlement');
        $statuses = $this->sendConcurrentNotifications($payload);

        $this->assertSame([200, 200], collect($statuses)->sort()->values()->all());
        $this->assertSame(1, ReservationStatusLog::where('reservation_id', $reservation->reservation_id)->count());
        $this->assertDatabaseHas('payments', ['payment_id' => $payment->payment_id, 'status' => 'paid']);
    }

    public function test_invalid_server_key_returns_502_and_allows_safe_retry_with_same_order_id(): void
    {
        [$user, $reservation, $payment] = $this->makeBooking('simulated');
        \Illuminate\Support\Facades\Http::fake([
            'https://app.sandbox.midtrans.com/snap/v1/transactions' => \Illuminate\Support\Facades\Http::response([
                'error_messages' => ['Access denied due to unauthorized transaction, please check client or server key'],
            ], 401),
        ]);

        $first = $this->actingAs($user, 'sanctum')->postJson(
            "/api/reservations/{$reservation->reservation_id}/pay",
            ['method' => 'qris'],
        );

        $first->assertStatus(502)
            ->assertDontSee(self::SERVER_KEY);
        $this->assertDatabaseHas('payments', [
            'payment_id' => $payment->payment_id,
            'midtrans_order_id' => $payment->payment_code,
            'gateway_status' => 'init_rejected',
            'snap_token' => null,
            'status' => 'pending',
        ]);

        \Illuminate\Support\Facades\Http::fake([
            'https://app.sandbox.midtrans.com/snap/v1/transactions' => \Illuminate\Support\Facades\Http::response([
                'token' => 'recovered-snap-token',
                'redirect_url' => 'https://app.sandbox.midtrans.com/snap/v2/vtweb/recovered',
            ], 201),
        ]);

        $retry = $this->actingAs($user, 'sanctum')->postJson(
            "/api/reservations/{$reservation->reservation_id}/pay",
            ['method' => 'qris'],
        );

        $retry->assertOk()
            ->assertJsonPath('data.checkout.order_id', $payment->payment_code)
            ->assertJsonPath('data.checkout.snap_token', 'recovered-snap-token');
    }

    public function test_invalid_payload_returns_422_and_allows_retry_with_same_order_id(): void
    {
        [$user, $reservation, $payment] = $this->makeBooking('simulated');
        \Illuminate\Support\Facades\Http::fake([
            'https://app.sandbox.midtrans.com/snap/v1/transactions' => \Illuminate\Support\Facades\Http::response([
                'error_messages' => ['customer_details.email format is invalid'],
            ], 400),
        ]);

        $response = $this->actingAs($user, 'sanctum')->postJson(
            "/api/reservations/{$reservation->reservation_id}/pay",
            ['method' => 'qris'],
        );

        $response->assertStatus(422);
        $this->assertDatabaseHas('payments', [
            'payment_id' => $payment->payment_id,
            'midtrans_order_id' => $payment->payment_code,
            'gateway_status' => 'init_rejected',
            'status' => 'pending',
        ]);
    }

    public function test_duplicate_order_id_checks_status_and_returns_409_when_pending_without_token(): void
    {
        [$user, $reservation, $payment] = $this->makeBooking('simulated');
        \Illuminate\Support\Facades\Http::fake([
            'https://app.sandbox.midtrans.com/snap/v1/transactions' => \Illuminate\Support\Facades\Http::response([
                'error_messages' => ['transaction_details.order_id has already been taken'],
            ], 400),
            "https://api.sandbox.midtrans.com/v2/{$payment->payment_code}/status" => \Illuminate\Support\Facades\Http::response([
                'status_code' => '201',
                'order_id' => $payment->payment_code,
                'transaction_status' => 'pending',
                'gross_amount' => '111000.00',
                'currency' => 'IDR',
            ], 200),
        ]);

        $response = $this->actingAs($user, 'sanctum')->postJson(
            "/api/reservations/{$reservation->reservation_id}/pay",
            ['method' => 'qris'],
        );

        $response->assertStatus(409);
        $this->assertDatabaseHas('payments', [
            'payment_id' => $payment->payment_id,
            'midtrans_order_id' => $payment->payment_code,
            'status' => 'pending',
        ]);
    }

    public function test_provider_timeout_marks_uncertain_and_next_retry_checks_status_first(): void
    {
        [$user, $reservation, $payment] = $this->makeBooking('simulated');
        \Illuminate\Support\Facades\Http::fake(function () {
            throw new \Illuminate\Http\Client\ConnectionException('cURL error 28: Operation timed out');
        });

        $first = $this->actingAs($user, 'sanctum')->postJson(
            "/api/reservations/{$reservation->reservation_id}/pay",
            ['method' => 'qris'],
        );

        $first->assertStatus(502);
        $this->assertDatabaseHas('payments', [
            'payment_id' => $payment->payment_id,
            'midtrans_order_id' => $payment->payment_code,
            'gateway_status' => 'init_uncertain',
            'status' => 'pending',
        ]);

        \Illuminate\Support\Facades\Http::fake([
            "https://api.sandbox.midtrans.com/v2/{$payment->payment_code}/status" => \Illuminate\Support\Facades\Http::response([
                'status_code' => '404',
                'status_message' => "Transaction doesn't exist.",
            ], 200),
            'https://app.sandbox.midtrans.com/snap/v1/transactions' => \Illuminate\Support\Facades\Http::response([
                'token' => 'snap-after-timeout',
                'redirect_url' => 'https://app.sandbox.midtrans.com/snap/v2/vtweb/after-timeout',
            ], 201),
        ]);

        $retry = $this->actingAs($user, 'sanctum')->postJson(
            "/api/reservations/{$reservation->reservation_id}/pay",
            ['method' => 'qris'],
        );

        $retry->assertOk()
            ->assertJsonPath('data.checkout.snap_token', 'snap-after-timeout');
    }

    public function test_successful_charge_with_local_persistence_failure_returns_503(): void
    {
        [$user, $reservation, $payment] = $this->makeBooking('simulated');

        \Illuminate\Support\Facades\Http::fake(function () use ($payment) {
            // Simulate concurrent state change before local Snap token persistence commits.
            Payment::whereKey($payment->payment_id)->update(['status' => 'cancelled']);

            return \Illuminate\Support\Facades\Http::response([
                'token' => 'secret-snap-token-not-persisted',
                'redirect_url' => 'https://app.sandbox.midtrans.com/snap/v2/vtweb/lost',
            ], 201);
        });

        $response = $this->actingAs($user, 'sanctum')->postJson(
            "/api/reservations/{$reservation->reservation_id}/pay",
            ['method' => 'qris'],
        );

        $response->assertStatus(503)
            ->assertDontSee('secret-snap-token-not-persisted');
    }

    public function test_concurrent_initializing_payment_returns_202_without_calling_gateway(): void
    {
        [$user, $reservation, $payment] = $this->makeBooking('midtrans');
        $payment->update([
            'gateway_status' => 'initializing',
            'snap_token' => null,
        ]);

        \Illuminate\Support\Facades\Http::fake();

        $response = $this->actingAs($user, 'sanctum')->postJson(
            "/api/reservations/{$reservation->reservation_id}/pay",
            ['method' => 'qris'],
        );

        $response->assertStatus(202);
        \Illuminate\Support\Facades\Http::assertNothingSent();
    }

    public function test_late_settlement_after_user_cancellation_does_not_reactivate_reservation(): void
    {
        [$user, $reservation, $payment] = $this->makeBooking();

        $this->actingAs($user, 'sanctum')
            ->patchJson("/api/reservations/{$reservation->reservation_id}/cancel")
            ->assertOk();

        $this->postJson('/api/payments/midtrans/notification', $this->notification($payment, 'settlement'))
            ->assertOk();

        $this->assertDatabaseHas('payments', ['payment_id' => $payment->payment_id, 'status' => 'paid']);
        $this->assertDatabaseHas('reservations', ['reservation_id' => $reservation->reservation_id, 'status' => 'cancelled']);
    }

    public function test_missing_snap_token_from_midtrans_returns_502_without_false_success(): void
    {
        [$user, $reservation, $payment] = $this->makeBooking('simulated');
        \Illuminate\Support\Facades\Http::fake([
            'https://app.sandbox.midtrans.com/snap/v1/transactions' => \Illuminate\Support\Facades\Http::response([
                'redirect_url' => 'https://app.sandbox.midtrans.com/snap/v2/vtweb/missing-token',
            ], 201),
        ]);

        $response = $this->actingAs($user, 'sanctum')->postJson(
            "/api/reservations/{$reservation->reservation_id}/pay",
            ['method' => 'qris'],
        );

        $response->assertStatus(502);
        $this->assertDatabaseHas('payments', [
            'payment_id' => $payment->payment_id,
            'midtrans_order_id' => $payment->payment_code,
            'gateway_status' => 'init_uncertain',
            'snap_token' => null,
            'status' => 'pending',
        ]);
    }

    /** @return array{0: User, 1: Reservation, 2: Payment} */
    private function makeBooking(string $gateway = 'midtrans', string $reservationStatus = 'pending', string $paymentStatus = 'pending'): array
    {
        $user = User::create([
            'name' => 'Midtrans Customer '.Str::random(6),
            'email' => Str::lower(Str::random(12)).'@example.test',
            'password' => 'test-password',
            'role' => 'pelanggan',
        ]);
        $room = Room::create([
            'room_type_id' => $this->roomType->room_type_id,
            'room_number' => 'M'.Str::upper(Str::random(7)),
            'name' => 'Midtrans Test Room',
            'status' => 'Aktif',
        ]);
        $checkIn = Carbon::today()->addDays(30);
        $reservation = Reservation::create([
            'booking_code' => 'BK-'.Str::upper(Str::random(12)),
            'user_id' => $user->user_id,
            'room_id' => $room->room_id,
            'check_in' => $checkIn->toDateString(),
            'check_out' => $checkIn->copy()->addDays(2)->toDateString(),
            'total_nights' => 2,
            'guest_count' => 1,
            'price_per_night' => 100000,
            'total_price' => 111000,
            'status' => $reservationStatus,
            'payment_deadline' => now()->addHour(),
        ]);
        $paymentCode = 'PAY-'.Str::upper(Str::random(18));
        $payment = Payment::create([
            'payment_code' => $paymentCode,
            'reservation_id' => $reservation->reservation_id,
            'method' => 'transfer',
            'amount' => 111000,
            'status' => $paymentStatus,
            'gateway' => $gateway,
            'midtrans_order_id' => $gateway === 'midtrans' ? $paymentCode : null,
        ]);

        return [$user, $reservation, $payment];
    }

    private function notification(Payment $payment, string $transactionStatus): array
    {
        $payload = [
            'order_id' => $payment->payment_code,
            'status_code' => '200',
            'gross_amount' => '111000.00',
            'transaction_status' => $transactionStatus,
            'fraud_status' => 'accept',
            'merchant_id' => self::MERCHANT_ID,
            'currency' => 'IDR',
        ];
        $payload['signature_key'] = $this->signature($payload);

        return $payload;
    }

    private function signature(array $payload): string
    {
        return hash(
            'sha512',
            (string) $payload['order_id']
                .(string) $payload['status_code']
                .(string) $payload['gross_amount']
                .self::SIGNATURE_SECRET,
        );
    }

    /** @param array<string, mixed> $payload
     * @return array<int, int>
     */
    private function sendConcurrentNotifications(array $payload): array
    {
        DB::unprepared(sprintf(
            'CREATE TRIGGER `%s` BEFORE UPDATE ON `payments` FOR EACH ROW SET @midtrans_test_delay = SLEEP(1)',
            self::WEBHOOK_DELAY_TRIGGER,
        ));

        $barrier = sys_get_temp_dir().DIRECTORY_SEPARATOR.'midtrans-webhook-'.Str::uuid();
        $releasePath = $barrier.'.go';
        $processes = [];
        $readyPaths = [];

        try {
            for ($index = 0; $index < 2; $index++) {
                $readyPath = $barrier.'.'.$index.'.ready';
                $readyPaths[] = $readyPath;
                $connection = config('database.connections.mariadb');
                $process = new Process([
                    PHP_BINARY,
                    __DIR__.'/../Support/concurrent-webhook-worker.php',
                    $readyPath,
                    $releasePath,
                ], dirname(__DIR__, 2), [
                    'APP_ENV' => 'testing',
                    'DB_CONNECTION' => 'mariadb',
                    'DB_DATABASE' => self::TEST_DATABASE,
                    'DB_URL' => '',
                    'DB_HOST' => (string) $connection['host'],
                    'DB_PORT' => (string) $connection['port'],
                    'DB_USERNAME' => (string) $connection['username'],
                    'DB_PASSWORD' => (string) $connection['password'],
                    'MIDTRANS_SIGNATURE_KEY' => self::SIGNATURE_SECRET,
                    'MIDTRANS_MERCHANT_ID' => self::MERCHANT_ID,
                    'BOOKING_TEST_PAYLOAD' => json_encode($payload, JSON_THROW_ON_ERROR),
                ], null, 20);
                $process->start();
                $processes[] = $process;
            }

            $deadline = microtime(true) + 10;
            while (count(array_filter($readyPaths, 'file_exists')) !== 2) {
                foreach ($processes as $process) {
                    if (! $process->isRunning() && ! $process->isSuccessful()) {
                        $this->fail('Concurrent webhook worker failed before the barrier: '.$process->getErrorOutput());
                    }
                }
                if (microtime(true) >= $deadline) {
                    $this->fail('Concurrent webhook workers did not connect to MariaDB in time.');
                }
                usleep(10000);
            }

            file_put_contents($releasePath, 'go');
            $statuses = [];
            foreach ($processes as $process) {
                $process->wait();
                $this->assertTrue($process->isSuccessful(), 'Concurrent webhook worker failed: '.$process->getErrorOutput());
                $result = json_decode($process->getOutput(), true, flags: JSON_THROW_ON_ERROR);
                $statuses[] = (int) $result['status'];
            }

            return $statuses;
        } finally {
            file_put_contents($releasePath, 'go');
            foreach ($processes as $process) {
                if ($process->isRunning()) {
                    $process->stop(1);
                }
            }
            DB::unprepared('DROP TRIGGER IF EXISTS `'.self::WEBHOOK_DELAY_TRIGGER.'`');
            foreach (array_merge($readyPaths, [$releasePath]) as $path) {
                if (file_exists($path)) {
                    unlink($path);
                }
            }
        }
    }
}
