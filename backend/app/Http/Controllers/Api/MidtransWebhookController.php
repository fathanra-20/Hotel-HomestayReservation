<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\MidtransPaymentSync;
use Illuminate\Http\Request;
use InvalidArgumentException;

class MidtransWebhookController extends Controller
{
    public function handle(Request $request, MidtransPaymentSync $paymentSync)
    {
        $payload = $request->json()->all();
        if (! is_array($payload)) {
            return response()->json(['message' => 'Invalid payload.'], 400);
        }

        $orderId = $payload['order_id'] ?? null;
        $statusCode = $payload['status_code'] ?? null;
        $grossAmount = $payload['gross_amount'] ?? null;
        $signatureKey = $payload['signature_key'] ?? null;

        if (! is_string($orderId) || ! preg_match('/^[A-Za-z0-9._~-]{1,50}$/', $orderId)
            || ! is_scalar($statusCode) || ! ctype_digit((string) $statusCode)
            || ! is_scalar($grossAmount) || ! is_numeric($grossAmount)
            || ! is_string($signatureKey) || $signatureKey === '') {
            return response()->json(['message' => 'Missing or invalid notification fields.'], 400);
        }

        if (isset($payload['currency']) && strtoupper((string) $payload['currency']) !== 'IDR') {
            return response()->json(['message' => 'Unsupported transaction currency.'], 422);
        }

        $merchantId = config('midtrans.merchant_id');
        if (! is_string($merchantId) || $merchantId === '') {
            return response()->json(['message' => 'Merchant verification is not configured.'], 500);
        }
        if (! isset($payload['merchant_id']) || ! hash_equals($merchantId, (string) $payload['merchant_id'])) {
            return response()->json(['message' => 'Invalid merchant.'], 401);
        }

        $signatureSecret = config('midtrans.signature_key');
        if (! is_string($signatureSecret) || $signatureSecret === '') {
            return response()->json(['message' => 'Notification verification is not configured.'], 500);
        }

        $expectedSignature = hash('sha512', (string) $orderId.(string) $statusCode.(string) $grossAmount.$signatureSecret);
        if (! hash_equals($expectedSignature, $signatureKey)) {
            return response()->json(['message' => 'Invalid signature.'], 401);
        }

        try {
            $result = $paymentSync->apply(
                $orderId,
                isset($payload['transaction_status']) ? (string) $payload['transaction_status'] : null,
                isset($payload['fraud_status']) ? (string) $payload['fraud_status'] : null,
                (string) $grossAmount,
            );
        } catch (InvalidArgumentException $exception) {
            return response()->json(['message' => $exception->getMessage()], 422);
        }

        if (! $result) {
            return response()->json(['message' => 'Payment not found for this order ID.'], 404);
        }

        return response()->json(['message' => 'OK']);
    }
}
