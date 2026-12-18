<?php

namespace Tests\Feature;

use App\Mail\AuthEmail;
use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\URL;
use Tests\TestCase;

class AuthAndMailFlowTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config([
            'app.url' => 'https://pelanggan.hotel.test',
            'app.frontend_url' => 'https://pelanggan.hotel.test',
            'mail.default' => 'array',
        ]);

        Schema::dropIfExists('personal_access_tokens');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');

        Schema::create('users', function (Blueprint $table) {
            $table->id('user_id');
            $table->string('name', 100);
            $table->string('email', 100)->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('google_id')->nullable();
            $table->string('avatar')->nullable();
            $table->string('password')->nullable();
            $table->enum('role', ['pengelola', 'pelanggan']);
            $table->string('phone', 20)->nullable();
            $table->timestamps();
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('personal_access_tokens', function (Blueprint $table) {
            $table->id();
            $table->morphs('tokenable');
            $table->text('name');
            $table->string('token', 64)->unique();
            $table->text('abilities')->nullable();
            $table->timestamp('last_used_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();
        });
    }

    public function test_customer_registration_forces_pelanggan_role_and_sends_verification_email(): void
    {
        Mail::fake();

        $response = $this->postJson('/api/auth/register', [
            'name' => 'Tamu Baru',
            'email' => 'Tamu.Baru@Example.Test',
            'password' => 'secret123',
            'phone' => '081234567890',
            'role' => 'pengelola',
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.role', 'pelanggan')
            ->assertJsonPath('user.email', 'tamu.baru@example.test')
            ->assertJsonPath('email_verification_sent', true)
            ->assertJsonStructure(['token', 'token_type']);

        Mail::assertSent(AuthEmail::class, function (AuthEmail $mail) {
            return $mail->hasTo('tamu.baru@example.test')
                && $mail->kind === 'verify'
                && str_contains($mail->actionUrl, '/api/auth/email/verify/');
        });
    }

    public function test_email_verification_requires_valid_signed_url_and_marks_verified(): void
    {
        $user = User::create([
            'name' => 'Verify User',
            'email' => 'verify@example.test',
            'password' => 'secret123',
            'role' => 'pelanggan',
        ]);

        $signedUrl = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(60),
            ['id' => $user->user_id, 'hash' => sha1($user->email)],
        );
        $path = parse_url($signedUrl, PHP_URL_PATH).'?'.parse_url($signedUrl, PHP_URL_QUERY);

        $this->getJson('/api/auth/email/verify/'.$user->user_id.'/'.sha1($user->email))
            ->assertStatus(403);

        $this->getJson($path)
            ->assertOk()
            ->assertJsonPath('message', 'Email berhasil diverifikasi.');

        $this->assertNotNull($user->fresh()->email_verified_at);
    }

    public function test_login_logout_and_me_enforce_sanctum_token_lifecycle(): void
    {
        User::create([
            'name' => 'Pelanggan Satu',
            'email' => 'pelanggan@example.test',
            'password' => 'secret123',
            'role' => 'pelanggan',
        ]);

        $login = $this->postJson('/api/auth/login', [
            'email' => 'PELANGGAN@EXAMPLE.TEST',
            'password' => 'secret123',
        ]);

        $login->assertOk();
        $token = (string) $login->json('token');

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('user.email', 'pelanggan@example.test');

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->postJson('/api/auth/logout')
            ->assertOk();

        app('auth')->forgetGuards();

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/auth/me')
            ->assertUnauthorized();
    }

    public function test_pelanggan_cannot_access_pengelola_endpoints(): void
    {
        $pelanggan = User::create([
            'name' => 'Customer Only',
            'email' => 'customer@example.test',
            'password' => 'secret123',
            'role' => 'pelanggan',
        ]);
        $token = $pelanggan->createToken('auth_token')->plainTextToken;

        $this->getJson('/api/payments')->assertUnauthorized();

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/payments')
            ->assertForbidden();

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->postJson('/api/room-types', ['name' => 'Test', 'price' => 100000, 'capacity' => 2])
            ->assertForbidden();
    }

    public function test_forgot_and_reset_password_sends_mail_updates_password_and_revokes_tokens(): void
    {
        Mail::fake();

        $user = User::create([
            'name' => 'Reset User',
            'email' => 'reset@example.test',
            'password' => 'old-password',
            'role' => 'pelanggan',
        ]);
        $oldToken = $user->createToken('auth_token')->plainTextToken;

        $this->postJson('/api/auth/forgot-password', ['email' => 'reset@example.test'])
            ->assertOk();

        $resetToken = null;
        Mail::assertSent(AuthEmail::class, function (AuthEmail $mail) use (&$resetToken) {
            if ($mail->kind !== 'reset') {
                return false;
            }
            parse_str((string) parse_url($mail->actionUrl, PHP_URL_QUERY), $query);
            $resetToken = $query['token'] ?? null;

            return $mail->hasTo('reset@example.test') && is_string($resetToken) && $resetToken !== '';
        });

        $this->postJson('/api/auth/reset-password', [
            'email' => 'reset@example.test',
            'token' => $resetToken,
            'password' => 'new-password-123',
            'password_confirmation' => 'new-password-123',
        ])->assertOk();

        app('auth')->forgetGuards();

        $this->withHeader('Authorization', 'Bearer '.$oldToken)
            ->getJson('/api/auth/me')
            ->assertUnauthorized();

        $this->postJson('/api/auth/login', [
            'email' => 'reset@example.test',
            'password' => 'old-password',
        ])->assertUnauthorized();

        $this->postJson('/api/auth/login', [
            'email' => 'reset@example.test',
            'password' => 'new-password-123',
        ])->assertOk();
    }

    public function test_forgot_password_returns_generic_200_for_unknown_email(): void
    {
        Mail::fake();

        $this->postJson('/api/auth/forgot-password', ['email' => 'missing@example.test'])
            ->assertOk();

        Mail::assertNothingSent();
    }
}
