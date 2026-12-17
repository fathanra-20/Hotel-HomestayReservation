@extends('emails.layout')

@section('title', 'Notifikasi Reservasi')

@section('content')
    <tr>
        <td class="px-mobile" style="padding:20px 32px 0; background-color:#FFFFFF;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FDFBF7; border:1px solid #EAE2D6; border-radius:10px;">
                <tr>
                    <td colspan="2" style="padding:18px 20px 10px; border-bottom:1px solid #EAE2D6;">
                        <p style="margin:0; font-size:11px; line-height:16px; letter-spacing:1.5px; text-transform:uppercase; color:#C5A059; font-weight:bold;">Ringkasan Reservasi</p>
                        <p style="margin:4px 0 0; font-family:Georgia, 'Times New Roman', serif; font-size:20px; line-height:26px; color:#4A2E1B; font-weight:bold;">{{ $roomType }}</p>
                    </td>
                </tr>
                <tr>
                    <td class="summary-label" width="42%" style="padding:10px 20px 4px; font-size:12px; line-height:18px; color:#9B6B43; vertical-align:top;">Kode Reservasi</td>
                    <td style="padding:10px 20px 4px; font-size:13px; line-height:18px; color:#4A2E1B; font-weight:bold; vertical-align:top;">{{ $bookingCode }}</td>
                </tr>
                <tr>
                    <td class="summary-label" style="padding:6px 20px; font-size:12px; line-height:18px; color:#9B6B43; vertical-align:top;">Tipe Kamar</td>
                    <td style="padding:6px 20px; font-size:13px; line-height:18px; color:#4A2E1B; vertical-align:top;">{{ $roomType }}</td>
                </tr>
                <tr>
                    <td class="summary-label" style="padding:6px 20px; font-size:12px; line-height:18px; color:#9B6B43; vertical-align:top;">Jumlah Kamar</td>
                    <td style="padding:6px 20px; font-size:13px; line-height:18px; color:#4A2E1B; vertical-align:top;">{{ $roomCount }} kamar</td>
                </tr>
                <tr>
                    <td class="summary-label" style="padding:6px 20px; font-size:12px; line-height:18px; color:#9B6B43; vertical-align:top;">Check-In</td>
                    <td style="padding:6px 20px; font-size:13px; line-height:18px; color:#4A2E1B; vertical-align:top;">{{ $checkIn }}</td>
                </tr>
                <tr>
                    <td class="summary-label" style="padding:6px 20px; font-size:12px; line-height:18px; color:#9B6B43; vertical-align:top;">Check-Out</td>
                    <td style="padding:6px 20px; font-size:13px; line-height:18px; color:#4A2E1B; vertical-align:top;">{{ $checkOut }}</td>
                </tr>
                <tr>
                    <td class="summary-label" style="padding:6px 20px; font-size:12px; line-height:18px; color:#9B6B43; vertical-align:top;">Jumlah Malam</td>
                    <td style="padding:6px 20px; font-size:13px; line-height:18px; color:#4A2E1B; vertical-align:top;">{{ $nights }} malam</td>
                </tr>
                @if ($discount > 0)
                    <tr>
                        <td class="summary-label" style="padding:6px 20px; font-size:12px; line-height:18px; color:#9B6B43; vertical-align:top;">Diskon Voucher{{ $voucherCode ? ' ('.$voucherCode.')' : '' }}</td>
                        <td style="padding:6px 20px; font-size:13px; line-height:18px; color:#4A2E1B; vertical-align:top;">-Rp{{ number_format($discount, 0, ',', '.') }}</td>
                    </tr>
                @endif
                <tr>
                    <td class="summary-label" style="padding:6px 20px; font-size:12px; line-height:18px; color:#9B6B43; vertical-align:top;">Total</td>
                    <td style="padding:6px 20px; font-size:14px; line-height:20px; color:#4A2E1B; font-weight:bold; vertical-align:top;">{{ $total }}</td>
                </tr>
                <tr>
                    <td class="summary-label" style="padding:6px 20px 16px; font-size:12px; line-height:18px; color:#9B6B43; vertical-align:top;">Status</td>
                    <td style="padding:6px 20px 16px; font-size:13px; line-height:18px; color:#4A2E1B; font-weight:bold; vertical-align:top;">{{ $status }}</td>
                </tr>
            </table>
        </td>
    </tr>

    @if ($showPaymentInstruction)
        <tr>
            <td class="px-mobile" style="padding:18px 32px 0; background-color:#FFFFFF;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F5EFE6; border:1px solid #EAE2D6; border-radius:10px;">
                    <tr>
                        <td style="padding:16px 20px;">
                            <p style="margin:0 0 10px; font-size:13px; line-height:19px; color:#4A2E1B; font-weight:bold;">Instruksi Pembayaran</p>
                            <p style="margin:0 0 6px; font-size:12px; line-height:18px; color:#7A5E4B;">Metode: <strong style="color:#4A2E1B;">{{ $paymentMethod }}</strong></p>
                            <p style="margin:0 0 6px; font-size:12px; line-height:18px; color:#7A5E4B;">Kode Pembayaran: <strong style="color:#4A2E1B;">{{ $paymentCode }}</strong></p>
                            <p style="margin:0 0 6px; font-size:12px; line-height:18px; color:#7A5E4B;">Jumlah: <strong style="color:#4A2E1B;">{{ $paymentAmount }}</strong></p>
                            @if ($paymentDeadline)
                                <p style="margin:0; font-size:12px; line-height:18px; color:#7A5E4B;">Batas Pembayaran: <strong style="color:#4A2E1B;">{{ $paymentDeadline }}</strong></p>
                            @endif
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    @endif

    <tr>
        <td class="px-mobile" align="center" style="padding:24px 32px 28px; background-color:#FFFFFF;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                    <td class="button-mobile" align="center" style="background-color:#4A2E1B; border-radius:8px;">
                        <a href="{{ $frontendUrl }}" target="_blank" style="display:inline-block; padding:13px 28px; font-size:13px; line-height:18px; color:#FDFBF7; font-weight:bold; text-decoration:none;">Lihat Reservasi</a>
                    </td>
                </tr>
            </table>
        </td>
    </tr>
@endsection
