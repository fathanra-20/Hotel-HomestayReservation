<?php

namespace Tests\Unit;

use App\Models\Payment;
use App\Models\Reservation;
use App\Models\User;
use App\Services\MidtransGateway;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class MidtransGatewayTest extends TestCase
{
    public function test_charge_uses_sandbox_server_key_and_returns_token_without_saving_payment(): void
    {
        config([
            'midtrans.server_key' => 'server-key-test-only',
            'midtrans.client_key' => 'client-key-test-only',
            'midtrans.is_production' => false,
        ]);

        Http::fake([
            'https://app.sandbox.midtrans.com/snap/v1/transactions' => Http::response([
                'token' => 'snap-token-test',
                'redirect_url' => 'https://sandbox.example.test/snap',
            ], 201),
        ]);

        $user = new User(['name' => 'Sandbox Customer', 'email' => 'sandbox@example.test', 'phone' => '08123456789']);
        $reservation = new Reservation(['total_price' => 222000]);
        $reservation->setRelation('user', $user);
        $payment = new Payment([
            'payment_code' => 'PAY-TEST-01',
            'amount' => 222000,
            'method' => 'card',
        ]);
        $payment->setRelation('reservation', $reservation);

        $result = app(MidtransGateway::class)->charge([
            'payment' => $payment,
            'amount' => 222000,
            'method' => 'card',
            'order_id' => 'PAY-TEST-01',
        ]);

        $this->assertTrue($result['success'], json_encode($result, JSON_THROW_ON_ERROR));
        $this->assertSame('snap-token-test', $result['snap_token']);
        $this->assertSame('PAY-TEST-01', $result['order_id']);
        $this->assertNull($payment->snap_token, 'Gateway service must not write database state.');

        Http::assertSent(function (Request $request) {
            return $request->url() === 'https://app.sandbox.midtrans.com/snap/v1/transactions'
                && $request->hasHeader('Authorization', 'Basic '.base64_encode('server-key-test-only:'))
                && $request['transaction_details']['order_id'] === 'PAY-TEST-01'
                && $request['transaction_details']['gross_amount'] === 222000
                && $request['enabled_payments'] === ['credit_card']
                && $request['credit_card']['secure'] === true;
        });
    }

    public function test_charge_fails_closed_when_server_configuration_is_missing(): void
    {
        config([
            'midtrans.server_key' => null,
            'midtrans.client_key' => 'client-key-test-only',
            'services.payment.driver' => 'midtrans',
        ]);
        Http::fake();

        $result = app(MidtransGateway::class)->charge([
            'payment' => new Payment(['payment_code' => 'PAY-TEST-02', 'amount' => 1000]),
            'amount' => 1000,
        ]);

        $this->assertFalse($result['success']);
        Http::assertNothingSent();
    }

    public function test_enabled_payment_channels_cover_card_qris_virtual_accounts_and_mandiri_bill(): void
    {
        config([
            'midtrans.server_key' => 'server-key-test-only',
            'midtrans.client_key' => 'client-key-test-only',
            'midtrans.is_production' => false,
        ]);
        $expectedChannels = [
            'transfer' => ['bca_va', 'echannel', 'bni_va', 'bri_va', 'permata_va'],
            'bca_va' => ['bca_va'],
            'mandiri_bill' => ['echannel'],
            'qris' => ['qris', 'gopay'],
            'card' => ['credit_card'],
        ];
        $actualChannels = [];
        Http::fake(function (Request $request) use (&$actualChannels) {
            $method = substr((string) $request['transaction_details']['order_id'], strlen('PAY-CHANNEL-'));
            $actualChannels[$method] = $request['enabled_payments'];

            return Http::response(['token' => 'snap-token-test', 'redirect_url' => 'https://sandbox.example.test'], 201);
        });

        foreach (array_keys($expectedChannels) as $method) {
            $result = app(MidtransGateway::class)->charge([
                'payment' => new Payment([
                    'payment_code' => 'PAY-CHANNEL-'.$method,
                    'amount' => 1000,
                    'method' => $method,
                ]),
                'amount' => 1000,
                'method' => $method,
            ]);
            $this->assertTrue($result['success']);
        }

        $this->assertSame($expectedChannels, $actualChannels);
        Http::assertSentCount(count($expectedChannels));
    }

    public function test_charge_does_not_expose_server_key_in_gateway_result(): void
    {
        config([
            'midtrans.server_key' => 'server-key-never-return-this',
            'midtrans.client_key' => 'client-key-test-only',
            'midtrans.is_production' => false,
        ]);
        Http::fake([
            '*' => Http::response(['token' => 'snap-token-test', 'redirect_url' => 'https://sandbox.example.test'], 201),
        ]);

        $payment = new Payment(['payment_code' => 'PAY-TEST-03', 'amount' => 1000]);
        $result = app(MidtransGateway::class)->charge(['payment' => $payment, 'amount' => 1000]);

        $this->assertStringNotContainsString('server-key-never-return-this', json_encode($result));
    }

    public function test_charge_classifies_auth_error_without_exposing_server_key(): void
    {
        config([
            'midtrans.server_key' => 'invalid-server-key-secret',
            'midtrans.client_key' => 'client-key-test-only',
            'midtrans.is_production' => false,
        ]);
        Http::fake([
            '*' => Http::response([
                'error_messages' => ['Access denied due to unauthorized transaction, please check client or server key'],
            ], 401),
        ]);

        $payment = new Payment(['payment_code' => 'PAY-AUTH-01', 'amount' => 100000]);
        $result = app(MidtransGateway::class)->charge(['payment' => $payment, 'amount' => 100000]);

        $this->assertFalse($result['success']);
        $this->assertSame('auth_error', $result['error_type']);
        $this->assertSame(401, $result['http_status']);
        $this->assertFalse($result['retryable']);
        $this->assertFalse($result['uncertain']);
        $this->assertStringNotContainsString('invalid-server-key-secret', json_encode($result));
    }

    public function test_charge_classifies_validation_error(): void
    {
        config([
            'midtrans.server_key' => 'server-key-test-only',
            'midtrans.client_key' => 'client-key-test-only',
            'midtrans.is_production' => false,
        ]);
        Http::fake([
            '*' => Http::response([
                'error_messages' => ['customer_details.email format is invalid'],
            ], 400),
        ]);

        $payment = new Payment(['payment_code' => 'PAY-VAL-01', 'amount' => 100000]);
        $result = app(MidtransGateway::class)->charge(['payment' => $payment, 'amount' => 100000]);

        $this->assertFalse($result['success']);
        $this->assertSame('validation_error', $result['error_type']);
        $this->assertSame(400, $result['http_status']);
        $this->assertFalse($result['retryable']);
        $this->assertFalse($result['uncertain']);
    }

    public function test_charge_classifies_duplicate_order_id_error(): void
    {
        config([
            'midtrans.server_key' => 'server-key-test-only',
            'midtrans.client_key' => 'client-key-test-only',
            'midtrans.is_production' => false,
        ]);
        Http::fake([
            '*' => Http::response([
                'error_messages' => ['transaction_details.order_id has already been taken'],
            ], 400),
        ]);

        $payment = new Payment(['payment_code' => 'PAY-DUP-01', 'amount' => 100000]);
        $result = app(MidtransGateway::class)->charge(['payment' => $payment, 'amount' => 100000]);

        $this->assertFalse($result['success']);
        $this->assertSame('duplicate_order_id', $result['error_type']);
        $this->assertSame(400, $result['http_status']);
        $this->assertFalse($result['retryable']);
        $this->assertTrue($result['uncertain']);
    }

    public function test_charge_classifies_server_error_and_timeout_as_retryable_and_uncertain(): void
    {
        config([
            'midtrans.server_key' => 'server-key-test-only',
            'midtrans.client_key' => 'client-key-test-only',
            'midtrans.is_production' => false,
        ]);
        Http::fake([
            '*' => Http::response(['error_messages' => ['Internal error']], 503),
        ]);

        $payment = new Payment(['payment_code' => 'PAY-5XX-01', 'amount' => 100000]);
        $serverErrorResult = app(MidtransGateway::class)->charge(['payment' => $payment, 'amount' => 100000]);

        $this->assertFalse($serverErrorResult['success']);
        $this->assertSame('server_error', $serverErrorResult['error_type']);
        $this->assertTrue($serverErrorResult['retryable']);
        $this->assertTrue($serverErrorResult['uncertain']);

        Http::fake(function () {
            throw new ConnectionException('cURL error 28: Operation timed out');
        });

        $timeoutResult = app(MidtransGateway::class)->charge(['payment' => $payment, 'amount' => 100000]);

        $this->assertFalse($timeoutResult['success']);
        $this->assertSame('network_error', $timeoutResult['error_type']);
        $this->assertTrue($timeoutResult['retryable']);
        $this->assertTrue($timeoutResult['uncertain']);
    }

    public function test_status_uses_v2_order_status_endpoint_and_handles_not_found_and_auth_error(): void
    {
        config([
            'midtrans.server_key' => 'server-key-test-only',
            'midtrans.client_key' => 'client-key-test-only',
            'midtrans.is_production' => false,
        ]);

        Http::fake([
            'https://api.sandbox.midtrans.com/v2/PAY-404/status' => Http::response([
                'status_code' => '404',
                'status_message' => "Transaction doesn't exist.",
            ], 200),
            'https://api.sandbox.midtrans.com/v2/PAY-401/status' => Http::response([
                'status_message' => 'Access denied',
            ], 401),
            'https://api.sandbox.midtrans.com/v2/PAY-OK/status' => Http::response([
                'status_code' => '200',
                'order_id' => 'PAY-OK',
                'transaction_status' => 'settlement',
                'gross_amount' => '100000.00',
            ], 200),
        ]);

        $notFound = app(MidtransGateway::class)->status('PAY-404');
        $this->assertTrue($notFound['success']);
        $this->assertTrue($notFound['not_found']);

        $authError = app(MidtransGateway::class)->status('PAY-401');
        $this->assertFalse($authError['success']);
        $this->assertTrue($authError['auth_error']);

        $ok = app(MidtransGateway::class)->status('PAY-OK');
        $this->assertTrue($ok['success']);
        $this->assertSame('settlement', $ok['status']);
    }
}
