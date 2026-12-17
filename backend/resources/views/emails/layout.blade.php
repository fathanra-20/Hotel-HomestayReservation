<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="x-apple-disable-message-reformatting">
    <title>@yield('title', 'Notifikasi Reservasi')</title>
    <style>
        body { margin: 0; padding: 0; width: 100% !important; background-color: #F5EFE6; }
        table { border-collapse: collapse; }
        img { border: 0; outline: none; text-decoration: none; }
        a { text-decoration: none; }
        @media screen and (max-width: 600px) {
            .email-container { width: 100% !important; }
            .px-mobile { padding-left: 20px !important; padding-right: 20px !important; }
            .stack-mobile { display: block !important; width: 100% !important; }
            .button-mobile { width: 100% !important; text-align: center !important; }
            .summary-label { padding-bottom: 4px !important; }
        }
    </style>
</head>
<body style="margin:0; padding:0; background-color:#F5EFE6; color:#4A2E1B; font-family:Arial, Helvetica, sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F5EFE6;">
        <tr>
            <td align="center" style="padding:24px 12px;">
                <table role="presentation" class="email-container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px; max-width:600px; background-color:#FFFFFF; border:1px solid #EAE2D6; border-radius:12px; overflow:hidden;">
                    <tr>
                        <td class="px-mobile" style="background-color:#4A2E1B; padding:24px 32px;">
                            <p style="margin:0; font-family:Georgia, 'Times New Roman', serif; font-size:24px; line-height:30px; color:#FDFBF7; font-weight:bold;">{{ $homestay ?? config('mail.from.name', 'Rise Hotel & Sanctuary') }}</p>
                            <p style="margin:6px 0 0; font-size:11px; line-height:16px; letter-spacing:2px; text-transform:uppercase; color:#C5A059;">Sanctuary of Refined Living</p>
                        </td>
                    </tr>
                    <tr>
                        <td class="px-mobile" style="padding:28px 32px 8px; background-color:#FFFFFF;">
                            <p style="margin:0 0 16px; font-size:15px; line-height:24px; color:#4A2E1B;">Yth. {{ $greetingName }},</p>
                            <p style="margin:0; font-size:14px; line-height:22px; color:#7A5E4B;">{{ $intro }}</p>
                        </td>
                    </tr>
                    @yield('content')
                    <tr>
                        <td class="px-mobile" style="padding:24px 32px 28px; background-color:#FDFBF7; border-top:1px solid #EAE2D6;">
                            <p style="margin:0 0 6px; font-size:12px; line-height:18px; color:#7A5E4B;">
                                Butuh bantuan? Hubungi kami di
                                <a href="mailto:{{ $contactEmail }}" style="color:#9B6B43; text-decoration:underline;">{{ $contactEmail }}</a>
                                atau telepon {{ $contactPhone }}.
                            </p>
                            <p style="margin:0; font-size:11px; line-height:17px; color:#9B6B43;">
                                Email ini dikirim otomatis oleh sistem. Mohon tidak membalas email ini.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
