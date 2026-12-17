<?php

namespace App\Mail;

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
        public string $kind = 'checkin',
    ) {
    }

    public function envelope(): Envelope
    {
        $subject = $this->kind === 'checkin'
            ? 'Email Check-in — '.($this->homestayName())
            : 'Email Check-out — '.($this->homestayName());

        return new Envelope(subject: $subject);
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.reservation',
            with: $this->buildData(),
        );
    }

    public function buildData(): array
    {
        $this->reservation->loadMissing(['user', 'room.roomType']);

        $reservation = $this->reservation;
        $user = $reservation->user;
        $room = $reservation->room;
        $roomType = $room?->roomType;

        $checkIn = $this->formatDate($reservation->check_in);
        $checkOut = $this->formatDate($reservation->check_out);

        return [
            'kind' => $this->kind,
            'homestay' => $this->homestayName(),
            'frontendUrl' => rtrim((string) (config('app.frontend_url') ?? env('FRONTEND_URL', 'http://localhost:5173')), '/'),
            'greetingName' => $user?->name ?: 'Pelanggan',
            'intro' => $this->kind === 'checkin'
                ? 'Status reservasi Anda sudah berubah menjadi check-in. Silakan persiapkan check-in sesuai kontrak.'
                : 'Status reservasi Anda sudah berakhir. Terima kasih atas kunjungan Anda.',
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

    protected function formatRupiah(float $amount): string
    {
        return 'Rp'.number_format($amount, 0, ',', '.');
    }
}
