<?php

namespace App\Services;

use App\Models\Payment;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Log;

class MidtransGateway implements PaymentGateway
{
    public function charge(array $payload): array
    {
        /** @var Payment $payment */
        $payment = $payload['payment'] ?? null;

        if (! $payment) {
            return [
                'success' => false,
                'reference' => '',
                'message' => 'Data pembayaran tidak ditemukan.',
            ];
        }

        $serverKey = config('midtrans.server_key');

        if (! $serverKey) {
            return (new SimulatedGateway())->charge($payload);
        }

        $isProd = config('midtrans.is_production', false);
        $baseUrl = $isProd
            ? 'https://app.midtrans.com/snap/v1/transactions'
            : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

        $amount = (float) ($payload['amount'] ?? $payment->amount ?? 0);
        $method = $payload['method'] ?? $payment->method ?? 'transfer';
        $orderId = $payment->payment_code;

        $body = [
            'transaction_details' => [
                'order_id' => $orderId,
                'gross_amount' => (int) round($amount),
            ],
            'customer_details' => [
                'first_name' => $payment->reservation?->user?->name ?? 'Tamu',
                'email' => $payment->reservation?->user?->email ?? 'tamu@risehotel.id',
                'phone' => $payment->reservation?->user?->phone ?? '08123456789',
            ],
            'enabled_payments' => $this->enabledPaymentsFor($method),
        ];

        try {
            $response = Http::withBasicAuth($serverKey, '')
                ->withHeaders(['Content-Type' => 'application/json', 'Accept' => 'application/json'])
                ->post($baseUrl, $body);

            if ($response->successful() && isset($response['token'])) {
                $snapToken = (string) $response['token'];
                $redirectUrl = $response->input('redirect_url');

                $payment->gateway = 'midtrans';
                $payment->snap_token = $snapToken;
                $payment->midtrans_order_id = $orderId;
                $payment->redirect_url = $redirectUrl;
                $payment->save();

                return [
                    'success' => true,
                    'reference' => $snapToken,
                    'message' => 'Snap token berhasil dibuat.',
                    'snap_token' => $snapToken,
                    'order_id' => $orderId,
                    'redirect_url' => $redirectUrl,
                ];
            }

            $error = $response->json('error_messages.0') ?? 'Gagal membuat transaksi Midtrans.';

            return [
                'success' => false,
                'reference' => '',
                'message' => (string) $error,
            ];
        } catch (\Throwable $e) {
            Log::error('Midtrans charge error: '.$e->getMessage());

            return [
                'success' => false,
                'reference' => '',
                'message' => 'Gagal terhubung ke Midtrans gateway.',
            ];
        }
    }

    public function refund(array $payload): array
    {
        /** @var Payment $payment */
        $payment = $payload['payment'] ?? null;

        if (! $payment) {
            return ['success' => false, 'reference' => '', 'message' => 'Pembayaran tidak ditemukan.'];
        }

        $serverKey = config('midtrans.server_key');

        if (! $serverKey) {
            return (new SimulatedGateway())->refund($payload);
        }

        $orderId = $payment->midtrans_order_id ?? $payment->payment_code;
        $isProd = config('midtrans.is_production', false);
        $baseUrl = $isProd
            ? "https://api.midtrans.com/v2/{$orderId}/refund"
            : "https://api.sandbox.midtrans.com/v2/{$orderId}/refund";

        try {
            $response = Http::withBasicAuth($serverKey, '')
                ->withHeaders(['Content-Type' => 'application/json', 'Accept' => 'application/json'])
                ->post($baseUrl, [
                    'refund_key' => 'REF-'.now()->format('YmdHis').Str::upper(Str::random(4)),
                    'amount' => (int) round((float) $payment->amount),
                ]);

            if ($response->successful()) {
                return ['success' => true, 'reference' => 'REF-MID-'.now()->format('YmdHis'), 'message' => 'Refund Midtrans berhasil.'];
            }

            return ['success' => false, 'reference' => '', 'message' => 'Gagal melakukan refund Midtrans.'];
        } catch (\Throwable $e) {
            Log::error('Midtrans refund error: '.$e->getMessage());

            return ['success' => false, 'reference' => '', 'message' => 'Exception refund Midtrans: '.$e->getMessage()];
        }
    }

    public function status(string $orderId): array
    {
        $serverKey = config('midtrans.server_key');

        if (! $serverKey) {
            return ['status' => null];
        }

        $isProd = config('midtrans.is_production', false);
        $url = ($isProd ? 'https://api.midtrans.com' : 'https://api.sandbox.midtrans.com')."/v2/transactions/{$orderId}";

        try {
            $response = Http::withBasicAuth($serverKey, '')
                ->withHeaders(['Accept' => 'application/json'])
                ->get($url);

            if ($response->successful()) {
                $data = $response->json();

                $status = $data['transaction_status'] ?? $data['status'] ?? null;

                return ['status' => $status, 'data' => $data];
            }

            return ['status' => null];
        } catch (\Throwable $e) {
            Log::error('Midtrans status error: '.$e->getMessage());

            return ['status' => null];
        }
    }

    private function enabledPaymentsFor(string $method): array
    {
        return match (strtolower($method)) {
            'qris' => ['gopay', 'qris'],
            'card' => ['credit_card'],
            default => ['bca_va', 'mandiri_bill', 'bni_va', 'bri_va', 'permata_va'],
        };
    }
}
