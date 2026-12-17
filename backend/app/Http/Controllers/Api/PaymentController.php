<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;

class PaymentController extends Controller
{
    use PresentsData;

    public function index()
    {
        $payments = Payment::with(['reservation.user'])
            ->orderByDesc('created_at')
            ->get()
            ->map(function (Payment $payment) {
                $presented = $this->presentPayment($payment);
                $reservation = $payment->reservation;
                $presented['reservation_id'] = $payment->reservation_id;
                $presented['id'] = 'PAY-'.$payment->reservation_id;
                $presented['booking_code'] = $reservation?->booking_code ?? '';
                $presented['user_name'] = $reservation?->user?->name ?? '';

                return $presented;
            })->values();

        return response()->json(['data' => $payments]);
    }
}
