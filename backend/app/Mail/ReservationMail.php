<?php

namespace App\Mail;

use App\Models\Payment;
use App\Models\Reservation;
use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ReservationMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public Reservation $reservation,
        public string $kind = 'created',
    ) {
    }

    public function envelope(): Envelope
    {
        $property = $this->homestayName();

        $subject = match ($this->kind) {
            'paid' => "Pembayaran Berhasil — Reservasi Terkonfirmasi — {$property}",
            'cancelled' => "Reservasi Dibatalkan — {$property}",
            default => "Reservasi Anda Telah Dibuat — {$property}",
        };

        return new Envelope(subject: $subject);
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.reservation',
            with: $this->buildData(),
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function buildData(): array
    {
        $this->reservation->loadMissing(['user', 'room.roomType', 'payment']);

        $reservation = $this->reservation;
        $user = $reservation->user;
        $room = $reservation->room;
        $roomType = $room?->roomType;
        $payment = $reservation->payment;

        $checkIn = $this->formatDate($reservation->check_in);
        $checkOut = $this->formatDate($reservation->check_out);

        return [
            'kind' => $this->kind,
            'homestay' => $this->homestayName(),
            'frontendUrl' => rtrim((string) (config('app.frontend_url') ?? env('FRONTEND_URL', 'http://localhost:5173')), '/'),
            'greetingName' => $user?->name ?: 'Pelanggan',
            'intro' => match ($this->kind) {
                'paid' => 'Terima kasih. Pembayaran Anda telah kami terima dan reservasi Anda kini telah terkonfirmasi.',
                'cancelled' => 'Reservasi Anda telah dibatalkan. Kami mengharapkan kesempatan untuk menyambut Anda pada kunjungan berikutnya.',
                default => 'Reservasi Anda telah kami catat dan saat ini menunggu pembayaran. Silakan selesaikan pembayaran sesuai instruksi di bawah ini.',
            },
            'bookingCode' => $reservation->booking_code,
            'roomType' => $roomType?->name ?? 'Kamar',
            'roomCount' => 1,
            'roomNumber' => $room?->room_number,
            'checkIn' => $checkIn,
            'checkOut' => $checkOut,
            'nights' => (int) $reservation->total_nights,
            'guestCount' => (int) $reservation->guest_count,
            'voucherCode' => $reservation->voucher_code,
            'discount' => (float) ($reservation->discount_amount ?? 0),
            'total' => $this->formatRupiah((float) $reservation->total_price),
            'status' => $this->statusLabel((string) $reservation->status),
            'showPaymentInstruction' => $this->kind === 'created' && $payment && $payment->status === 'pending',
            'paymentCode' => $payment?->payment_code,
            'paymentMethod' => $this->paymentMethodLabel($payment?->method),
            'paymentAmount' => $this->formatRupiah((float) ($payment?->amount ?? $reservation->total_price)),
            'paymentDeadline' => $reservation->payment_deadline
                ? $this->formatDateTime($reservation->payment_deadline)
                : null,
            'contactEmail' => (string) (config('mail.from.address') ?: 'reservasi@risehotel.id'),
            'contactPhone' => '+62 361 890 2888',
        ];
    }

    protected function homestayName(): string
    {
        return (string) (config('mail.from.name') ?: 'Rise Hotel & Sanctuary');
    }

    protected function statusLabel(string $status): string
    {
        return match ($status) {
            'pending' => 'Menunggu Pembayaran',
            'confirmed' => 'Terkonfirmasi',
            'checked_in' => 'Sedang Menginap',
            'completed' => 'Selesai',
            'cancelled' => 'Dibatalkan',
            default => $status,
        };
    }

    protected function paymentMethodLabel(?string $method): string
    {
        return match (strtolower((string) $method)) {
            'transfer', 'va', 'virtual_account' => 'Virtual Account Bank',
            'qris' => 'QRIS & Dompet Digital',
            'kartu', 'card' => 'Kartu Kredit / Debit',
            'tunai', 'receptionist' => 'Bayar di Resepsionis',
            default => $method ?: 'Virtual Account Bank',
        };
    }

    protected function formatDate(mixed $value): string
    {
        if (! $value) {
            return '-';
        }

        $date = $value instanceof \DateTimeInterface
            ? Carbon::instance($value)
            : Carbon::parse((string) $value);

        return $date->copy()
            ->setTimezone('Asia/Jakarta')
            ->locale('id')
            ->translatedFormat('j F Y');
    }

    protected function formatDateTime(mixed $value): string
    {
        if (! $value) {
            return '-';
        }

        $date = $value instanceof \DateTimeInterface
            ? Carbon::instance($value)
            : Carbon::parse((string) $value);

        return $date->copy()
            ->setTimezone('Asia/Jakarta')
            ->locale('id')
            ->translatedFormat('j F Y, H:i').' WIB';
    }

    protected function formatRupiah(float $amount): string
    {
        return 'Rp'.number_format($amount, 0, ',', '.');
    }
}
