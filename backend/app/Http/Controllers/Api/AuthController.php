<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Google\Client as GoogleClient;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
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

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => $data['password'],
            'role' => 'pelanggan',
            'phone' => $data['phone'] ?? null,
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Registrasi berhasil.',
            'user' => $user,
            'token' => $token,
            'token_type' => 'Bearer',
        ], 201);
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $data['email'])->first();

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
}
