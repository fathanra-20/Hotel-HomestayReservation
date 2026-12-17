<?php

namespace App\Services;

use Illuminate\Support\Str;

class SimulatedGateway implements PaymentGateway
{
    public function charge(array $payload): array
    {
        if (! empty($payload['simulate_failure'])) {
            return [
                'success' => false,
                'reference' => '',
                'message' => 'Pembayaran simulasi gagal.',
            ];
        }

        return [
            'success' => true,
            'reference' => 'SIM-'.now()->format('YmdHis').'-'.Str::upper(Str::random(4)),
            'message' => 'Pembayaran simulasi berhasil.',
        ];
    }

    public function refund(array $payload): array
    {
        if (! empty($payload['simulate_failure'])) {
            return [
                'success' => false,
                'reference' => '',
                'message' => 'Refund simulasi gagal.',
            ];
        }

        return [
            'success' => true,
            'reference' => 'REF-'.now()->format('YmdHis').'-'.Str::upper(Str::random(4)),
            'message' => 'Refund simulasi berhasil.',
        ];
    }
}
