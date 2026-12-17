<?php

namespace App\Services;

interface PaymentGateway
{
    /**
     * Charge a payment.
     *
     * @param  array<string, mixed>  $payload
     * @return array{success: bool, reference: string, message: string}
     */
    public function charge(array $payload): array;

    /**
     * Refund a payment.
     *
     * @param  array<string, mixed>  $payload
     * @return array{success: bool, reference: string, message: string}
     */
    public function refund(array $payload): array;
}
