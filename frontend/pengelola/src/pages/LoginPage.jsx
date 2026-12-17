import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { user, loading, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!loading && user) {
      navigate('/', { replace: true })
    }
  }, [loading, user, navigate])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Masukkan email dan kata sandi pengelola.')
      return
    }

    setSubmitting(true)
    try {
      await login(email.trim(), password)
      const target = location.state?.from?.pathname || '/'
      navigate(target, { replace: true })
    } catch (err) {
      setError(err?.message || 'Login gagal. Periksa kembali email dan kata sandi Anda.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-surface-page">
      <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
        <section className="order-2 rounded-2xl bg-brand p-8 text-surface sm:p-10 lg:order-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-accent">
            RISE HOTEL &amp; SANCTUARY
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">
            Panel Pengelola
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-surface/80">
            Kelola tipe kamar, unit kamar, fasilitas, reservasi, pembayaran, dan ketersediaan
            dalam satu tempat.
          </p>
        </section>

        <section className="order-1 rounded-2xl border border-dashboard-line bg-surface p-8 shadow-sm sm:p-10 lg:order-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-tertiary">
            Akses Terbatas
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-dashboard-ink sm:text-3xl">
            Masuk ke Akun Pengelola
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-dashboard-muted">
            Gunakan akun dengan peran pengelola untuk melanjutkan.
          </p>

          {error ? (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-status-cancelled-text/20 bg-status-cancelled-bg px-4 py-3 text-xs font-medium text-status-cancelled-text"
            >
              {error}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-semibold text-dashboard-muted"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="pengelola@example.com"
                className="h-11 w-full rounded-lg border border-dashboard-line bg-surface-field px-3.5 text-sm text-ink placeholder:text-muted/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/40"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-semibold text-dashboard-muted"
              >
                Kata Sandi
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Masukkan kata sandi"
                className="h-11 w-full rounded-lg border border-dashboard-line bg-surface-field px-3.5 text-sm text-ink placeholder:text-muted/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/40"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="h-11 w-full rounded-lg bg-brand px-4 text-sm font-bold text-white transition hover:bg-brand-hover focus:outline-none focus:ring-2 focus:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? 'Memproses...' : 'Masuk'}
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}
