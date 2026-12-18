<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AuthEmail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public User $user,
        public string $kind,
        public string $actionUrl,
    ) {
    }

    public function envelope(): Envelope
    {
        $homestay = $this->homestayName();
        $subject = $this->kind === 'verify'
            ? "Verifikasi Email Akun — {$homestay}"
            : "Reset Kata Sandi — {$homestay}";

        return new Envelope(subject: $subject);
    }

    public function content(): Content
    {
        $isVerify = $this->kind === 'verify';

        return new Content(
            view: 'emails.auth',
            with: [
                'homestay' => $this->homestayName(),
                'greetingName' => $this->user->name ?: 'Pelanggan',
                'intro' => $isVerify
                    ? 'Terima kasih telah mendaftar. Silakan klik tombol di bawah ini untuk memverifikasi alamat email akun Anda.'
                    : 'Kami menerima permintaan untuk mengatur ulang kata sandi akun Anda. Klik tombol di bawah ini untuk melanjutkan.',
                'actionLabel' => $isVerify ? 'Verifikasi Email' : 'Reset Kata Sandi',
                'actionUrl' => $this->actionUrl,
                'footnote' => $isVerify
                    ? 'Jika Anda tidak merasa membuat akun, Anda dapat mengabaikan email ini.'
                    : 'Tautan ini berlaku selama 60 menit. Jika Anda tidak meminta reset kata sandi, abaikan email ini.',
                'contactEmail' => (string) (config('mail.from.address') ?: 'reservasi@risehotel.id'),
                'contactPhone' => '+62 361 890 2888',
            ],
        );
    }

    private function homestayName(): string
    {
        return (string) (config('mail.from.name') ?: config('app.name', 'Rise Hotel & Sanctuary'));
    }
}
