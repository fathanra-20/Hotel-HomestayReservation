import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, User as UserIcon, Phone, Star } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Button } from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { forgotPasswordRequest, resetPasswordRequest } from '../services/hotelService';

type AuthMode = 'login' | 'register' | 'forgot' | 'reset';

export const AuthPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const resolveInitialMode = (): AuthMode => {
    const tab = searchParams.get('tab');
    if (tab === 'register') return 'register';
    if (tab === 'forgot-password') return 'forgot';
    if (tab === 'reset-password') return 'reset';
    return 'login';
  };
  const [mode, setMode] = useState<AuthMode>(resolveInitialMode);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(() => searchParams.get('email') || '');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [resetToken, setResetToken] = useState(() => searchParams.get('token') || '');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(() =>
    searchParams.get('verified') === '1'
      ? 'Email Anda berhasil diverifikasi. Silakan masuk ke akun Anda.'
      : '',
  );
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const googleButtonRef = useRef<HTMLDivElement | null>(null);
  const googleHandlerRef = useRef<(credential: string) => void>(() => undefined);

  const { login, register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'register') setMode('register');
    else if (tab === 'forgot-password') setMode('forgot');
    else if (tab === 'reset-password') setMode('reset');
    else setMode('login');

    const paramEmail = searchParams.get('email');
    const paramToken = searchParams.get('token');
    if (paramEmail) setEmail(paramEmail);
    if (paramToken) setResetToken(paramToken);
    if (searchParams.get('verified') === '1') {
      setNotice('Email Anda berhasil diverifikasi. Silakan masuk ke akun Anda.');
    }
    setError('');
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setNotice('');

    if (mode === 'forgot') {
      if (!email.trim()) {
        setError('Mohon masukkan alamat email akun Anda.');
        return;
      }
      setSubmitting(true);
      try {
        const message = await forgotPasswordRequest(email.trim());
        setNotice(message);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal mengirim tautan reset kata sandi.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'reset') {
      if (!email.trim() || !resetToken.trim() || !password.trim()) {
        setError('Mohon lengkapi email, token reset, dan kata sandi baru.');
        return;
      }
      if (password !== passwordConfirmation) {
        setError('Konfirmasi kata sandi tidak cocok.');
        return;
      }
      setSubmitting(true);
      try {
        const message = await resetPasswordRequest({
          email: email.trim(),
          token: resetToken.trim(),
          password,
          password_confirmation: passwordConfirmation,
        });
        setPassword('');
        setPasswordConfirmation('');
        setMode('login');
        setNotice(message);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal mengatur ulang kata sandi.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!email.trim() || !password.trim()) {
      setError('Mohon lengkapi alamat email dan kata sandi Anda.');
      return;
    }
    if (mode === 'register' && (!name.trim() || !phone.trim())) {
      setError('Mohon lengkapi nama lengkap dan nomor telepon untuk pendaftaran.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await register({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        });
      } else {
        await login(email.trim(), undefined, undefined, password);
      }
      navigate('/rooms');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

  const handleGoogleCredential = async (credential: string) => {
    setError('');
    setGoogleLoading(true);
    try {
      await loginWithGoogle(credential);
      navigate('/rooms');
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Masuk dengan Google gagal. Silakan coba lagi.',
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  googleHandlerRef.current = (credential: string) => {
    void handleGoogleCredential(credential);
  };

  useEffect(() => {
    if (!googleClientId) return undefined;

    let cancelled = false;
    let timer: number | undefined;

    const initialize = () => {
      if (cancelled || !window.google?.accounts?.id) return false;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        locale: 'id',
        callback: (response) => {
          if (response.credential) {
            googleHandlerRef.current(response.credential);
          } else {
            setError('Masuk dengan Google gagal. Silakan coba lagi.');
          }
        },
      });
      if (googleButtonRef.current) {
        window.google.accounts.id.renderButton(googleButtonRef.current, {
          theme: 'outline',
          size: 'large',
          shape: 'rectangular',
          text: 'signin_with',
          logo_alignment: 'left',
          width: 340,
          locale: 'id',
        });
      }
      setGoogleReady(true);
      return true;
    };

    if (!initialize()) {
      timer = window.setInterval(() => {
        if (initialize()) {
          if (timer) window.clearInterval(timer);
        }
      }, 300);
    }

    return () => {
      cancelled = true;
      if (timer) window.clearInterval(timer);
    };
  }, [googleClientId]);


  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
      <Navbar minimal />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="w-full max-w-5xl bg-white border border-[#EAE2D6] rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Panel (#4A2E1B) */}
          <div className="lg:col-span-6 bg-[#4A2E1B] text-[#FDFBF7] p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
            <div className="relative z-10 space-y-5 mt-4">
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight">
                Permudah reservasi dan nikmati liburan impian Anda bersama{' '}
                <span className="italic text-[#C5A059] font-normal">Rise Hotel</span> secara
                instan!
              </h1>
              <p className="text-xs sm:text-sm text-[#EFE8DC]/85 leading-relaxed">
                Akses kamar suite eksklusif, vila privat, dan penawaran terbaik dalam satu sentuhan
                mudah.
              </p>
            </div>

            {/* Trust Badge */}
            <div className="relative z-10 mt-10 bg-[#5C3B24]/80 border border-[#9B6B43]/40 rounded-2xl p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {[
                    { initials: 'AD', bg: 'bg-[#F5EFE6] text-[#4A2E1B]' },
                    { initials: 'RN', bg: 'bg-[#E8D5B7] text-[#4A2E1B]' },
                    { initials: 'SK', bg: 'bg-[#C5A059] text-[#4A2E1B]' },
                  ].map((av) => (
                    <span
                      key={av.initials}
                      className={`w-8 h-8 rounded-full ${av.bg} border-2 border-[#4A2E1B] flex items-center justify-center text-[10px] font-bold`}
                    >
                      {av.initials}
                    </span>
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-1 text-xs font-bold text-[#FDFBF7]">
                    <Star className="w-3.5 h-3.5 fill-[#C5A059] text-[#C5A059]" />
                    <span>4.9 / 5</span>
                  </div>
                  <p className="text-[11px] text-[#EFE8DC]/80">50.000+ Tamu Terverifikasi</p>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-md bg-[#C5A059] text-[#4A2E1B] text-[10px] font-bold tracking-wider uppercase shrink-0">
                RESMI 100%
              </span>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center bg-white">
            <div className="max-w-md mx-auto w-full space-y-6">
              <div>
                <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#C5A059]">
                  RISE HOTEL &amp; SANCTUARY
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#4A2E1B] mt-1">
                  {mode === 'login'
                    ? 'Hai, selamat datang kembali!'
                    : mode === 'register'
                      ? 'Buat akun Rise Sanctuary'
                      : mode === 'forgot'
                        ? 'Lupa Kata Sandi'
                        : 'Atur Ulang Kata Sandi'}
                </h2>
              </div>

              {/* Tab Switcher */}
              <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F5EFE6] border border-[#EAE2D6]">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setNotice('');
                  }}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    mode === 'login' || mode === 'forgot' || mode === 'reset'
                      ? 'bg-white text-[#4A2E1B] shadow-sm'
                      : 'text-[#7A5E4B] hover:text-[#4A2E1B]'
                  }`}
                >
                  Masuk
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                    setNotice('');
                  }}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    mode === 'register'
                      ? 'bg-white text-[#4A2E1B] shadow-sm'
                      : 'text-[#7A5E4B] hover:text-[#4A2E1B]'
                  }`}
                >
                  Daftar Baru
                </button>
              </div>

              {notice && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800" role="status">
                  {notice}
                </div>
              )}

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'register' && (
                  <>
                    <div>
                      <label className="block text-[10px] font-bold tracking-wider uppercase text-[#4A2E1B] mb-1.5">
                        Nama Lengkap
                      </label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 text-[#9B6B43] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="Nama sesuai kartu identitas"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F3EC]/70 border border-[#EAE2D6] text-xs sm:text-sm text-[#4A2E1B] placeholder:text-[#9B6B43]/60 focus:outline-none focus:border-[#9B6B43]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold tracking-wider uppercase text-[#4A2E1B] mb-1.5">
                        Nomor Telepon / WhatsApp
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-[#9B6B43] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          placeholder="+62 812-xxxx-xxxx"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F3EC]/70 border border-[#EAE2D6] text-xs sm:text-sm text-[#4A2E1B] placeholder:text-[#9B6B43]/60 focus:outline-none focus:border-[#9B6B43]"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-[10px] font-bold tracking-wider uppercase text-[#4A2E1B] mb-1.5">
                    Alamat Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#9B6B43] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      placeholder="nama@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F3EC]/70 border border-[#EAE2D6] text-xs sm:text-sm text-[#4A2E1B] placeholder:text-[#9B6B43]/60 focus:outline-none focus:border-[#9B6B43]"
                    />
                  </div>
                </div>

                {mode !== 'forgot' && (
                  <div>
                    <label className="block text-[10px] font-bold tracking-wider uppercase text-[#4A2E1B] mb-1.5">
                      {mode === 'reset' ? 'Kata Sandi Baru' : 'Kata Sandi'}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#9B6B43] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        placeholder={mode === 'reset' ? 'Masukkan kata sandi baru (min. 6 karakter)' : 'Masukkan kata sandi Anda'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#F7F3EC]/70 border border-[#EAE2D6] text-xs sm:text-sm text-[#4A2E1B] placeholder:text-[#9B6B43]/60 focus:outline-none focus:border-[#9B6B43]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9B6B43] hover:text-[#4A2E1B] cursor-pointer"
                        aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}

                {mode === 'reset' && (
                  <div>
                    <label className="block text-[10px] font-bold tracking-wider uppercase text-[#4A2E1B] mb-1.5">
                      Konfirmasi Kata Sandi Baru
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#9B6B43] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Ulangi kata sandi baru"
                        value={passwordConfirmation}
                        onChange={(e) => setPasswordConfirmation(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F3EC]/70 border border-[#EAE2D6] text-xs sm:text-sm text-[#4A2E1B] placeholder:text-[#9B6B43]/60 focus:outline-none focus:border-[#9B6B43]"
                      />
                    </div>
                  </div>
                )}

                {mode === 'login' && (
                  <div className="flex items-center justify-between text-xs">
                    <label className="flex items-center gap-2 text-[#7A5E4B] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="rounded border-[#D8CCBC] accent-[#4A2E1B]"
                      />
                      Ingat perangkat ini
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setError('');
                        setNotice('');
                      }}
                      className="font-semibold text-[#9B6B43] hover:text-[#4A2E1B] cursor-pointer"
                    >
                      Lupa kata sandi?
                    </button>
                  </div>
                )}

                {(mode === 'forgot' || mode === 'reset') && (
                  <div className="flex justify-end text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('login');
                        setError('');
                      }}
                      className="font-semibold text-[#9B6B43] hover:text-[#4A2E1B] cursor-pointer"
                    >
                      Kembali ke halaman masuk
                    </button>
                  </div>
                )}

                <Button type="submit" variant="primary" size="lg" fullWidth className="mt-2" disabled={submitting}>
                  {submitting
                    ? 'Memproses...'
                    : mode === 'login'
                      ? 'Masuk ke Akun'
                      : mode === 'register'
                        ? 'Daftar Sekarang'
                        : mode === 'forgot'
                          ? 'Kirim Tautan Reset'
                          : 'Simpan Kata Sandi Baru'}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </form>

              <div className="relative flex items-center justify-center">
                <div className="border-t border-[#EAE2D6] w-full" />
                <span className="bg-white px-3 text-[10px] font-bold tracking-widest uppercase text-[#9B6B43] shrink-0">
                  atau
                </span>
                <div className="border-t border-[#EAE2D6] w-full" />
              </div>

              <div className="space-y-2">
                {googleClientId ? (
                  <div className="flex min-h-[44px] justify-center overflow-hidden rounded-xl">
                    <div ref={googleButtonRef} className="flex justify-center" />
                  </div>
                ) : null}
                {(!googleClientId || !googleReady) && (
                  <button
                    type="button"
                    disabled={googleLoading}
                    onClick={() => {
                      if (!googleClientId) {
                        setError(
                          'Masuk dengan Google belum dikonfigurasi. Silakan hubungi pengelola.',
                        );
                      }
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6] hover:border-[#9B6B43] hover:bg-[#F7F3EC] transition-colors flex items-center justify-center gap-2.5 text-xs font-semibold text-[#4A2E1B] cursor-pointer disabled:opacity-60"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#EA4335"
                        d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 13.5s.6 4.5 1.6 6.5l3.7-2.9z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.9C3.5 21.4 7.4 24 12 24z"
                      />
                    </svg>
                    {googleLoading ? 'Memproses...' : 'Masuk dengan Google'}
                  </button>
                )}
              </div>

              <p className="text-[11px] text-center text-[#9B6B43] leading-relaxed">
                Dengan melanjutkan, Anda menyetujui{' '}
                <a href="#syarat" className="underline hover:text-[#4A2E1B]">
                  Syarat &amp; Ketentuan
                </a>{' '}
                serta{' '}
                <a href="#privasi" className="underline hover:text-[#4A2E1B]">
                  Kebijakan Privasi
                </a>{' '}
                Rise Hotel.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
