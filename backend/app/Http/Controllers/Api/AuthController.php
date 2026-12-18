<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\AuthEmail;
use App\Models\User;
use Google\Client as GoogleClient;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\URL;
use Throwable;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:100', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6'],
            'phone' => ['nullable', 'string', 'max:20'],
        ]);

        $email = strtolower(trim($data['email']));

        $user = User::create([
            'name' => $data['name'],
            'email' => $email,
            'password' => $data['password'],
            'role' => 'pelanggan',
            'phone' => $data['phone'] ?? null,
        ]);

        $verificationSent = $this->sendVerificationEmail($user);
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Registrasi berhasil.',
            'user' => $user,
            'token' => $token,
            'token_type' => 'Bearer',
            'email_verification_sent' => $verificationSent,
        ], 201);
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $email = strtolower(trim($data['email']));
        $user = User::where('email', $email)->first();

        if (! $user || ! $user->password) {
            return response()->json(['message' => 'Email atau kata sandi salah.'], 401);
        }

        if (! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Email atau kata sandi salah.'], 401);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Login berhasil.',
            'user' => $user,
            'token' => $token,
            'token_type' => 'Bearer',
        ]);
    }


    public function google(Request $request)
    {
        $data = $request->validate([
            'credential' => ['required', 'string'],
        ]);

        $clientId = config('services.google.client_id');

        if (! $clientId) {
            Log::warning('Login Google gagal: GOOGLE_CLIENT_ID belum dikonfigurasi.');

            return response()->json([
                'message' => 'Masuk dengan Google gagal. Silakan coba lagi.',
            ], 503);
        }

        try {
            $client = new GoogleClient(['client_id' => $clientId]);
            $payload = $client->verifyIdToken($data['credential']);
        } catch (Throwable $exception) {
            Log::warning('Verifikasi token Google gagal.', [
                'error' => $exception->getMessage(),
            ]);

            $payload = false;
        }

        if (! is_array($payload)
            || empty($payload['sub'])
            || empty($payload['email'])
            || ! hash_equals((string) $clientId, (string) ($payload['aud'] ?? ''))
            || empty($payload['exp'])
            || (int) $payload['exp'] <= now()->timestamp
            || ! filter_var($payload['email_verified'] ?? false, FILTER_VALIDATE_BOOLEAN)) {
            return response()->json([
                'message' => 'Masuk dengan Google gagal. Silakan coba lagi.',
            ], 401);
        }

        $googleId = (string) $payload['sub'];
        $email = strtolower((string) $payload['email']);

        $user = User::where('google_id', $googleId)->first();

        if (! $user) {
            $user = User::whereRaw('LOWER(email) = ?', [$email])->first();
        }

        if ($user && $user->role === 'pengelola') {
            return response()->json([
                'message' => 'Akun pengelola harus masuk menggunakan email dan kata sandi.',
            ], 403);
        }

        if (! $user) {
            $user = User::create([
                'name' => (string) ($payload['name'] ?? strstr($email, '@', true) ?: 'Pelanggan'),
                'email' => $email,
                'google_id' => $googleId,
                'avatar' => isset($payload['picture']) ? (string) $payload['picture'] : null,
                'password' => null,
                'role' => 'pelanggan',
                'phone' => null,
            ]);
        } else {
            $user->google_id = $googleId;
            if (! $user->avatar && isset($payload['picture'])) {
                $user->avatar = (string) $payload['picture'];
            }
            if ($user->role !== 'pelanggan') {
                $user->role = 'pelanggan';
            }
            $user->save();
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Login berhasil.',
            'user' => $user,
            'token' => $token,
            'token_type' => 'Bearer',
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()?->currentAccessToken()?->delete();

        return response()->json(['message' => 'Logout berhasil.']);
    }

    public function me(Request $request)
    {
        return response()->json(['user' => $request->user()]);
    }

    public function forgotPassword(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
        ]);

        $email = strtolower(trim($data['email']));
        $user = User::where('email', $email)->first();

        if ($user) {
            try {
                $token = Password::broker()->createToken($user);
                $frontendUrl = rtrim((string) config('app.frontend_url', config('app.url')), '/');
                $resetUrl = $frontendUrl.'/auth?tab=reset-password&token='.urlencode($token).'&email='.urlencode($user->email);

                Mail::to($user->email)->send(new AuthEmail($user, 'reset', $resetUrl));
            } catch (Throwable $exception) {
                Log::warning('Gagal mengirim email reset kata sandi.', [
                    'user_id' => $user->user_id,
                    'exception' => $exception::class,
                ]);
            }
        }

        return response()->json([
            'message' => 'Jika email terdaftar, tautan reset kata sandi telah dikirim.',
        ]);
    }

    public function resetPassword(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'token' => ['required', 'string'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ]);

        $status = Password::broker()->reset(
            [
                'email' => strtolower(trim($data['email'])),
                'token' => $data['token'],
                'password' => $data['password'],
                'password_confirmation' => $data['password'],
            ],
            function (User $user, string $password) {
                $user->password = $password;
                $user->save();
                $user->tokens()->delete();
            },
        );

        if ($status !== Password::PASSWORD_RESET) {
            return response()->json([
                'message' => 'Tautan reset kata sandi tidak valid atau telah kedaluwarsa.',
            ], 422);
        }

        return response()->json([
            'message' => 'Kata sandi berhasil diperbarui. Silakan masuk kembali.',
        ]);
    }

    public function verifyEmail(Request $request, int $id, string $hash)
    {
        $user = User::findOrFail($id);

        if (! hash_equals(sha1($user->getEmailForVerification()), (string) $hash)) {
            return response()->json(['message' => 'Tautan verifikasi email tidak valid.'], 403);
        }

        if (Schema::hasColumn('users', 'email_verified_at') && ! $user->hasVerifiedEmail()) {
            $user->markEmailAsVerified();
        }

        if ($request->expectsJson()) {
            return response()->json(['message' => 'Email berhasil diverifikasi.']);
        }

        $frontendUrl = rtrim((string) config('app.frontend_url', config('app.url')), '/');

        return redirect()->away($frontendUrl.'/auth?verified=1');
    }

    public function resendVerification(Request $request)
    {
        $user = $request->user();
        if (! $user) {
            return response()->json(['message' => 'Sesi tidak valid.'], 401);
        }

        if (Schema::hasColumn('users', 'email_verified_at') && $user->hasVerifiedEmail()) {
            return response()->json(['message' => 'Email sudah terverifikasi.']);
        }

        if (! $this->sendVerificationEmail($user)) {
            return response()->json([
                'message' => 'Gagal mengirim email verifikasi. Periksa konfigurasi SMTP.',
            ], 503);
        }

        return response()->json(['message' => 'Email verifikasi telah dikirim.']);
    }

    private function sendVerificationEmail(User $user): bool
    {
        try {
            $verifyUrl = URL::temporarySignedRoute(
                'verification.verify',
                now()->addMinutes(60),
                [
                    'id' => $user->user_id,
                    'hash' => sha1($user->getEmailForVerification()),
                ],
            );

            Mail::to($user->email)->send(new AuthEmail($user, 'verify', $verifyUrl));

            return true;
        } catch (Throwable $exception) {
            Log::warning('Gagal mengirim email verifikasi akun.', [
                'user_id' => $user->user_id,
                'exception' => $exception::class,
            ]);

            return false;
        }
    }
}
