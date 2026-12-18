@extends('emails.layout')

@section('title', $actionLabel)

@section('content')
    <tr>
        <td class="px-mobile" style="padding:24px 32px; background-color:#FFFFFF;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                    <td align="center" style="border-radius:8px; background-color:#4A2E1B;">
                        <a href="{{ $actionUrl }}" target="_blank" class="button-mobile" style="display:inline-block; padding:13px 24px; font-size:14px; font-weight:bold; color:#FDFBF7; text-decoration:none; border-radius:8px;">
                            {{ $actionLabel }}
                        </a>
                    </td>
                </tr>
            </table>
            <p style="margin:20px 0 0; font-size:12px; line-height:19px; color:#7A5E4B;">
                {{ $footnote }}
            </p>
        </td>
    </tr>
@endsection
