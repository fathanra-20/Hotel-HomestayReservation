<?php

namespace App\Http\Controllers\Api;

use App\Models\Payment;
use App\Services\MidtransPaymentSync;
use Illuminate\Http\Request;

class MidtransWebhookController extends Controller
{
    public function handle(Request $request)
    {
        $payload = $request->json();

        if (! is_array($payload)) {
            return response()->json(['message' => 'Invalid payload.'], 400);
        }

        $orderId = $payload['order_id'] ?? null;
        $statusCode = $payload['status_code'] ?? null;
        $grossAmount = $payload['gross_amount'] ?? null;
        $signatureKey = $payload['signature_key'] ?? null;

        if (! $orderId || ! $statusCode || ! $grossAmount || ! $signatureKey) {
            return response()->json(['message' => 'Missing required fields.'], 400);
        }

        $signatureKeySecret = config('midtrans.signature_key');

        if (! $signatureKeySecret) {
            return response()->json(['message' => 'Signature key not configured.'], 500);
        }

        $input = (string) $orderId.(string) $statusCode.(string) $grossAmount.$signatureKeySecret;
        $expected = hash('sha512', $input);

        if (! hash_equals($expected, (string) $signatureKey)) {
            return response()->json(['message' => 'Invalid signature.'], 401);
        }

        $payment = Payment::where('midtrans_order_id', $orderId)->first();

        if (! $payment) {
            return response()->json(['message' => 'Payment not found.'], 404);
        }

        $transactionStatus = $payload['transaction_status'] ?? null;
        $fraudStatus = $payload['fraud_status'] ?? null;

        if ($transactionStatus) {
            app(MidtransPaymentSync::class)->apply($payment, (string) $transactionStatus, $fraudStatus ? (string) $fraudStatus : null);
        }

        return response()->json(['message' => 'OK']);
    }
}
