<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\Reservation;
use App\Services\MidtransGateway;
use App\Services\MidtransPaymentSync;
use Illuminate\Http\Request;
use InvalidArgumentException;

class PaymentStatusController extends Controller
{
    use PresentsData;

    public function show(Request $request, string $orderId)
    {
        $payment = Payment::query()
            ->where('gateway', 'midtrans')
            ->where(function ($query) use ($orderId) {
                $query->where('midtrans_order_id', $orderId)
                    ->orWhere('payment_code', $orderId);
            })
            ->with('reservation')
            ->first();

        if (! $payment || ! $payment->reservation) {
            return response()->json(['message' => 'Payment not found.'], 404);
        }

        $user = $request->user();
        if ($user->role !== 'pengelola' && (int) $payment->reservation->user_id !== (int) $user->user_id) {
            return response()->json(['message' => 'Anda tidak memiliki akses ke pembayaran ini.'], 403);
        }

        // The provider request is deliberately outside a database transaction/row lock.
        $result = app(MidtransGateway::class)->status($orderId);
        if (($result['success'] ?? false) && ! empty($result['status'])) {
            $gatewayData = $result['data'] ?? [];
            if (isset($gatewayData['currency']) && strtoupper((string) $gatewayData['currency']) !== 'IDR') {
                return response()->json(['message' => 'Unsupported transaction currency.'], 422);
            }

            try {
                app(MidtransPaymentSync::class)->apply(
                    $orderId,
                    (string) $result['status'],
                    isset($gatewayData['fraud_status']) ? (string) $gatewayData['fraud_status'] : null,
                    isset($gatewayData['gross_amount']) ? (string) $gatewayData['gross_amount'] : null,
                );
            } catch (InvalidArgumentException $exception) {
                return response()->json(['message' => $exception->getMessage()], 422);
            }
        }

        $payment = Payment::whereKey($payment->payment_id)->firstOrFail();
        $reservation = Reservation::whereKey($payment->reservation_id)->firstOrFail();

        return response()->json([
            'data' => [
                'order_id' => $orderId,
                'gateway_status' => ($result['success'] ?? false)
                    ? ($result['status'] ?? $payment->gateway_status)
                    : $payment->gateway_status,
                'gateway_reachable' => (bool) ($result['success'] ?? false),
                'payment' => $this->presentPayment($payment),
                'reservation' => $this->presentReservation($reservation),
            ],
        ]);
    }
}
