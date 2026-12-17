<?php

namespace App\Services;

use App\Models\Voucher;
use Illuminate\Validation\ValidationException;

class VoucherService
{
    /**
     * @return array{voucher: Voucher, discount: float}
     */
    public function resolve(string $code, float $subtotal, bool $lock = false): array
    {
        $query = Voucher::where('code', strtoupper(trim($code)));

        if ($lock) {
            $query->lockForUpdate();
        }

        $voucher = $query->first();

        if (! $voucher) {
            throw ValidationException::withMessages([
                'voucher_code' => 'Kode voucher tidak ditemukan.',
            ]);
        }

        $reason = $this->ineligibilityReason($voucher, $subtotal);
        if ($reason !== null) {
            throw ValidationException::withMessages([
                'voucher_code' => $reason,
            ]);
        }

        return [
            'voucher' => $voucher,
            'discount' => $voucher->discountFor($subtotal),
        ];
    }

    public function ineligibilityReason(Voucher $voucher, float $subtotal): ?string
    {
        if (! $voucher->is_active) {
            return 'Voucher sedang tidak aktif.';
        }

        if ($voucher->isNotStarted()) {
            return 'Voucher belum dapat digunakan.';
        }

        if ($voucher->isExpired()) {
            return 'Voucher sudah kedaluwarsa.';
        }

        if ($voucher->isQuotaExhausted()) {
            return 'Kuota voucher sudah habis.';
        }

        if ($subtotal < (float) $voucher->min_transaction) {
            return 'Minimal transaksi Rp'.number_format((float) $voucher->min_transaction, 0, ',', '.').'.';
        }

        return null;
    }
}
