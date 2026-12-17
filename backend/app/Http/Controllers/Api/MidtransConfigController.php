<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

class MidtransConfigController extends Controller
{
    public function show()
    {
        $enabled = strtolower((string) config('services.payment.driver')) === 'midtrans'
            && (bool) config('midtrans.server_key')
            && (bool) config('midtrans.client_key');
        $isProduction = (bool) config('midtrans.is_production', false);

        return response()->json([
            'data' => [
                'enabled' => $enabled,
                'environment' => $isProduction ? 'production' : 'sandbox',
                'client_key' => $enabled ? config('midtrans.client_key') : null,
                'snap_url' => $isProduction
                    ? 'https://app.midtrans.com/snap/snap.js'
                    : 'https://app.sandbox.midtrans.com/snap/snap.js',
            ],
        ]);
    }
}
