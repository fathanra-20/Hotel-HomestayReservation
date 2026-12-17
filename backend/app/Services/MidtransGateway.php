<?php

namespace App\Services;

use App\Models\Payment;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class MidtransGateway implements PaymentGateway
{
    public function charge(array $payload): array
    {
        /** @var Payment|null $payment */
        $payment = $payload['payment'] ?? null;

        if (! $payment) {
            return $this->failure('Data pembayaran tidak ditemukan.');
        }

        $serverKey = config('midtrans.server_key');
        if (! $serverKey || ! config('midtrans.client_key')) {
            return $this->failure('Konfigurasi Midtrans belum lengkap untuk backend dan Snap frontend.');
        }

        $amount = (int) round((float) ($payload['amount'] ?? $payment->amount ?? 0));
        if ($amount < 1) {
            return $this->failure('Nominal pembayaran Midtrans harus lebih besar dari nol.');
        }

        $method = (string) ($payload['method'] ?? $payment->method ?? 'transfer');
        $orderId = (string) ($payload['order_id'] ?? $payment->midtrans_order_id ?? $payment->payment_code);
        if (! preg_match('/^[A-Za-z0-9._~-]{1,50}$/', $orderId)) {
            return $this->failure('Order ID pembayaran tidak valid.');
        }

        $isProduction = (bool) config('midtrans.is_production', false);
        $url = $isProduction
            ? 'https://app.midtrans.com/snap/v1/transactions'
            : 'https://app.sandbox.midtrans.com/snap/v1/transactions';
        $user = $payment->reservation?->user;

        $body = [
            'transaction_details' => [
                'order_id' => $orderId,
                'gross_amount' => $amount,
            ],
            'customer_details' => [
                'first_name' => $user?->name ?: 'Tamu',
                'email' => $user?->email ?: 'tamu@risehotel.id',
                'phone' => $user?->phone ?: '08123456789',
            ],
            'enabled_payments' => $this->enabledPaymentsFor($method),
        ];

        if (in_array(strtolower($method), ['card', 'kartu'], true)) {
            $body['credit_card'] = ['secure' => true];
        }

        try {
            $response = Http::connectTimeout(3)
                ->timeout(12)
                ->withBasicAuth($serverKey, '')
                ->acceptJson()
                ->post($url, $body);

            $snapToken = $response->json('token');
            if ($response->successful() && is_string($snapToken) && $snapToken !== '') {
                return [
                    'success' => true,
                    'reference' => $snapToken,
                    'message' => 'Snap token berhasil dibuat.',
                    'snap_token' => $snapToken,
                    'order_id' => $orderId,
                    'redirect_url' => $response->json('redirect_url'),
                ];
            }

            return $this->classifyChargeFailure($response, $serverKey);
        } catch (\Throwable $exception) {
            Log::warning('Midtrans Snap token request failed.', [
                'order_id' => $orderId,
                'exception' => $exception::class,
            ]);

            return $this->failure('Tidak dapat menghubungi Midtrans. Silakan coba kembali.', [
                'error_type' => 'network_error',
                'retryable' => true,
                'uncertain' => true,
            ]);
        }
    }

    public function refund(array $payload): array
    {
        /** @var Payment|null $payment */
        $payment = $payload['payment'] ?? null;
        if (! $payment) {
            return $this->failure('Pembayaran tidak ditemukan.');
        }

        $serverKey = config('midtrans.server_key');
        if (! $serverKey) {
            return $this->failure('Midtrans belum dikonfigurasi.');
        }

        $orderId = (string) ($payment->midtrans_order_id ?? $payment->payment_code);
        $isProduction = (bool) config('midtrans.is_production', false);
        $url = ($isProduction ? 'https://api.midtrans.com' : 'https://api.sandbox.midtrans.com')
            .'/v2/'.rawurlencode($orderId).'/refund';

        try {
            $response = Http::connectTimeout(3)
                ->timeout(12)
                ->withBasicAuth($serverKey, '')
                ->acceptJson()
                ->post($url, [
                    // Stable key makes retries of this refund idempotent at the provider.
                    'refund_key' => 'REF-'.$payment->payment_code,
                    'amount' => (int) round((float) ($payload['amount'] ?? $payment->amount)),
                ]);

            if ($response->successful()) {
                return [
                    'success' => true,
                    'reference' => (string) ($response->json('refund_key') ?? 'REF-'.$payment->payment_code),
                    'message' => 'Refund Midtrans berhasil.',
                ];
            }

            return $this->failure('Gagal melakukan refund Midtrans.', [
                'http_status' => $response->status(),
                'retryable' => $response->serverError(),
            ]);
        } catch (\Throwable $exception) {
            Log::warning('Midtrans refund request failed.', [
                'payment_id' => $payment->payment_id,
                'exception' => $exception::class,
            ]);

            return $this->failure('Tidak dapat menghubungi Midtrans untuk refund.', [
                'retryable' => true,
            ]);
        }
    }

    /** @return array{success: bool, status: ?string, data?: array<string, mixed>, not_found?: bool, http_status?: int} */
    public function status(string $orderId): array
    {
        $serverKey = config('midtrans.server_key');
        if (! $serverKey) {
            return ['success' => false, 'status' => null];
        }

        $isProduction = (bool) config('midtrans.is_production', false);
        $url = ($isProduction ? 'https://api.midtrans.com' : 'https://api.sandbox.midtrans.com')
            .'/v2/'.rawurlencode($orderId).'/status';

        try {
            $response = Http::connectTimeout(3)
                ->timeout(12)
                ->withBasicAuth($serverKey, '')
                ->acceptJson()
                ->get($url);

            if ($response->status() === 404) {
                return [
                    'success' => true,
                    'status' => null,
                    'not_found' => true,
                    'http_status' => 404,
                ];
            }

            if (! $response->successful()) {
                return [
                    'success' => false,
                    'status' => null,
                    'http_status' => $response->status(),
                    'auth_error' => in_array($response->status(), [401, 403], true),
                ];
            }

            $data = $response->json();
            if (is_array($data) && (string) ($data['status_code'] ?? '') === '404' && empty($data['transaction_status'])) {
                return [
                    'success' => true,
                    'status' => null,
                    'not_found' => true,
                    'http_status' => 404,
                ];
            }

            return [
                'success' => true,
                'status' => $data['transaction_status'] ?? null,
                'data' => is_array($data) ? $data : [],
            ];
        } catch (\Throwable $exception) {
            Log::warning('Midtrans status request failed.', [
                'order_id' => $orderId,
                'exception' => $exception::class,
            ]);

            return ['success' => false, 'status' => null];
        }
    }

    /** @return array{success: false, reference: string, message: string, error_type?: string, retryable?: bool, uncertain?: bool, http_status?: int} */
    private function failure(string $message, array $metadata = []): array
    {
        return array_merge([
            'success' => false,
            'reference' => '',
            'message' => $message,
        ], $metadata);
    }

    /** @return array{success: false, reference: string, message: string, error_type: string, retryable: bool, uncertain: bool, http_status: int} */
    private function classifyChargeFailure(Response $response, string $serverKey): array
    {
        $status = $response->status();
        $errorMessages = $response->json('error_messages');
        $rawMessages = is_array($errorMessages)
            ? array_values(array_filter(array_map('strval', $errorMessages), fn (string $m) => $m !== ''))
            : [];
        $statusMessage = (string) ($response->json('status_message') ?? '');
        $firstMessage = $rawMessages[0] ?? $statusMessage;
        $sanitizedMessage = $firstMessage !== ''
            ? str_replace($serverKey, '[REDACTED]', $firstMessage)
            : '';
        $combined = strtolower(implode(' ', array_merge($rawMessages, [$statusMessage])));

        if (in_array($status, [401, 403], true)) {
            return $this->failure('Konfigurasi autentikasi Midtrans ditolak oleh gateway. Silakan hubungi pengelola.', [
                'error_type' => 'auth_error',
                'http_status' => $status,
                'retryable' => false,
                'uncertain' => false,
            ]);
        }

        if (in_array($status, [400, 409], true)
            && preg_match('/order_id.*already|already.*taken|already.*used|already.*paid|sudah.*digunakan|duplicate.*order/i', $combined)) {
            return $this->failure('Midtrans menolak pembuatan ulang transaksi karena order ID sudah tercatat.', [
                'error_type' => 'duplicate_order_id',
                'http_status' => $status,
                'retryable' => false,
                'uncertain' => true,
            ]);
        }

        if ($status >= 400 && $status < 500 && ! in_array($status, [408, 429], true)) {
            return $this->failure(
                $sanitizedMessage !== '' ? $sanitizedMessage : 'Data transaksi ditolak oleh Midtrans.',
                [
                    'error_type' => 'validation_error',
                    'http_status' => $status,
                    'retryable' => false,
                    'uncertain' => false,
                ],
            );
        }

        if ($response->successful()) {
            return $this->failure('Respons Snap token Midtrans tidak lengkap.', [
                'error_type' => 'invalid_response',
                'http_status' => $status,
                'retryable' => false,
                'uncertain' => true,
            ]);
        }

        return $this->failure('Midtrans sedang tidak tersedia. Silakan coba kembali.', [
            'error_type' => in_array($status, [408, 429], true) ? 'rate_limited' : 'server_error',
            'http_status' => $status,
            'retryable' => true,
            'uncertain' => true,
        ]);
    }

    private function enabledPaymentsFor(string $method): array
    {
        return match (strtolower($method)) {
            'qris' => ['qris', 'gopay'],
            'card', 'kartu' => ['credit_card'],
            'bca_va' => ['bca_va'],
            'bni_va' => ['bni_va'],
            'bri_va' => ['bri_va'],
            'mandiri_bill' => ['echannel'],
            'permata_va' => ['permata_va'],
            default => ['bca_va', 'echannel', 'bni_va', 'bri_va', 'permata_va'],
        };
    }
}
