<?php

namespace App\Http\Controllers\Api;

use App\Models\Payment;
use App\Services\MidtransGateway;
use App\Services\MidtransPaymentSync;
use Illuminate\Http\Request;

class PaymentStatusController extends Controller
{
    use PresentsData;

    public function show(Request $request, string $orderId)
    {
        $payment = Payment::where('midtrans_order_id', $orderId)->first();

        if (! $payment) {
            return response()->json(['message' => 'Payment not found.'], 404);
        }

        $gateway = app(MidtransGateway::class);
        $result = $gateway->status($orderId);
        $status = $result['status'] ?? null;
        $data = $result['data'] ?? null;

        if ($status) {
            $transactionStatus = $status;
            $fraudStatus = $data['fraud_status'] ?? null;
            app(MidtransPaymentSync::class)->apply($payment, (string) $transactionStatus, $fraudStatus ? (string) $fraudStatus : null);
        }

        return response()->json([
            'data' => [
                'order_id' => $orderId,
                'status' => $status,
                'transaction_status' => $status,
                'payment' => $this->presentPayment($payment),
            ],
        ]);
    }
}
