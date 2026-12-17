<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProcessPaymentRequest;
use App\Http\Resources\PaymentResource;
use App\Models\Reservation;
use App\Services\PaymentService;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function __construct(
        private readonly PaymentService $paymentService,
    ) {
    }

    public function pay(ProcessPaymentRequest $request, Reservation $reservation): PaymentResource
    {
        $payment = $this->paymentService->processPayment(
            $reservation,
            $request->user(),
            $request->validated('method'),
            $request->boolean('simulate_success', true),
        );

        return new PaymentResource($payment);
    }

    public function confirmCash(Request $request, Reservation $reservation): PaymentResource
    {
        $payment = $this->paymentService->confirmCashPayment(
            $reservation,
            $request->user(),
        );

        return new PaymentResource($payment);
    }
}
