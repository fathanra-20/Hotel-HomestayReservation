<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Voucher;
use App\Services\VoucherService;
use Illuminate\Http\Request;

class VoucherController extends Controller
{
    public function __construct(private VoucherService $voucherService)
    {
    }

    public function index(Request $request)
    {
        $validated = $request->validate([
            'subtotal' => ['nullable', 'numeric', 'min:0'],
        ]);

        $subtotal = array_key_exists('subtotal', $validated)
            ? (float) $validated['subtotal']
            : null;

        $vouchers = Voucher::orderByRaw('expires_at IS NULL DESC')
            ->orderBy('expires_at')
            ->orderBy('voucher_id')
            ->get()
            ->map(function (Voucher $voucher) use ($subtotal) {
                $reason = $this->voucherService->ineligibilityReason(
                    $voucher,
                    $subtotal ?? (float) $voucher->min_transaction
                );

                return [
                    'voucher_id' => $voucher->voucher_id,
                    'code' => $voucher->code,
                    'name' => $voucher->name,
                    'description' => $voucher->description ?? '',
                    'discount_type' => $voucher->discount_type,
                    'discount_value' => (float) $voucher->discount_value,
                    'max_discount' => $voucher->max_discount !== null ? (float) $voucher->max_discount : null,
                    'min_transaction' => (float) $voucher->min_transaction,
                    'starts_at' => $voucher->starts_at?->toIso8601String(),
                    'expires_at' => $voucher->expires_at?->toIso8601String(),
                    'quota' => $voucher->quota,
                    'used_count' => (int) $voucher->used_count,
                    'remaining_quota' => $voucher->quota !== null
                        ? max(0, (int) $voucher->quota - (int) $voucher->used_count)
                        : null,
                    'is_active' => (bool) $voucher->is_active,
                    'terms' => $voucher->terms ?? '',
                    'eligible' => $reason === null,
                    'reason' => $reason,
                ];
            })->values();

        return response()->json(['data' => $vouchers]);
    }
}
