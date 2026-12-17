import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  BedIcon,
  CalendarIcon,
  FacilityIcon,
  GridIcon,
  HotelIcon,
  LayersIcon,
  LogoutIcon,
  ShieldIcon,
  WalletIcon,
} from '../components/ui/Icons'
import { DASHBOARD_ACTIVE_NAV, DASHBOARD_NAV } from '../utils/constants'

const NAV_ROUTES = {
  dashboard: '/',
  'tipe-kamar': '/tipe-kamar',
  kamar: '/kamar',
  fasilitas: '/fasilitas',
  reservasi: '/admin/reservasi',
  pembayaran: '/admin/pembayaran',
  ketersediaan: '/admin/ketersediaan',
}

const NAV_ICONS = {
  grid: GridIcon,
  layers: LayersIcon,
  bed: BedIcon,
  facility: FacilityIcon,
  calendar: CalendarIcon,
  wallet: WalletIcon,
}

function Sidebar({ activeNav, onNavigate }) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-line bg-surface">
      <div>
        <div className="flex items-center px-6 pt-[26px]">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-brand text-white">
            <HotelIcon className="h-5 w-5" />
          </span>
          <span className="ml-[10px] text-[18px] font-bold leading-[27px] text-ink">
            RISE
          </span>
        </div>

        <p className="mt-[33px] px-6 text-[10px] font-bold leading-[15px] tracking-[1.4px] text-muted">
          PANEL PENGELOLA
        </p>

        <nav className="mt-4 flex flex-col gap-2 px-4" aria-label="Navigasi pengelola">
          {DASHBOARD_NAV.map((item) => {
            const Icon = NAV_ICONS[item.icon] ?? GridIcon
            const active = item.id === (activeNav ?? DASHBOARD_ACTIVE_NAV)
            const to = NAV_ROUTES[item.id]

            const className = `flex h-[46px] w-[208px] items-center rounded-md pl-[14px] text-[12px] leading-[18px] transition ${
              active
                ? 'bg-brand-soft font-semibold text-brand'
                : 'font-semibold text-muted hover:bg-brand-soft'
            }`

            if (to) {
              return (
                <Link
                  key={item.id}
                  to={to}
                  onClick={onNavigate}
                  aria-current={active ? 'page' : undefined}
                  className={className}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="ml-[12px] whitespace-nowrap">{item.label}</span>
                </Link>
              )
            }

            return (
              <a
                key={item.id}
                href="#"
                onClick={(event) => event.preventDefault()}
                aria-current={active ? 'page' : undefined}
                className={className}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="ml-[12px] whitespace-nowrap">{item.label}</span>
              </a>
            )
          })}
        </nav>
      </div>

      <div className="mt-auto border-t border-line pt-4 pb-[24px]">
        <p className="mx-6 mt-[17px] text-[12px] font-bold leading-[18px] text-ink">
          Akun Pengelola
        </p>
        <a
          href="#"
          onClick={(event) => event.preventDefault()}
          className="mx-4 mt-[18px] flex h-[44px] items-center rounded-md pl-[14px] text-[13px] font-semibold leading-[19.5px] text-muted transition hover:bg-brand-soft"
        >
          <LogoutIcon className="h-5 w-5 shrink-0" />
          <span className="ml-[12px]">Keluar</span>
        </a>
      </div>
    </aside>
  )
}

function Topbar({ title = 'Dashboard', onMenuClick }) {
  return (
    <header className="flex h-[80px] shrink-0 items-center border-b border-line bg-surface px-4 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onMenuClick}
        className="mr-3 grid h-10 w-10 place-items-center rounded-md text-brand transition hover:bg-brand-soft focus:outline-none focus:ring-2 focus:ring-brand/40 md:hidden"
        aria-label="Buka navigasi"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 6h16" />
          <path d="M4 12h16" />
          <path d="M4 18h16" />
        </svg>
      </button>
      <nav className="flex items-center gap-[15px] text-[13px] leading-[19.5px] text-muted" aria-label="Breadcrumb">
        <span>Pengelola</span>
        <span>/</span>
        <span className="font-semibold text-brand">{title}</span>
      </nav>

      <div className="ml-auto flex h-10 w-fit items-center rounded-md bg-brand-soft px-[15px]">
        <ShieldIcon className="h-5 w-5 shrink-0 text-brand" />
        <span className="ml-[10px] text-[12px] font-semibold leading-[18px] text-brand">
          Akses Pengelola
        </span>
      </div>
    </header>
  )
}

export default function DashboardLayout({ children, title = 'Dashboard', activeNav }) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen w-full bg-surface-page">
      {drawerOpen && (
        <button
          type="button"
          aria-label="Tutup navigasi"
          className="fixed inset-0 z-40 bg-dashboard-ink/40 md:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <aside
      className={`fixed inset-y-0 left-0 z-30 w-64 h-screen border-r border-line bg-surface flex flex-col justify-between overflow-y-auto transform transition-transform duration-200 md:translate-x-0 ${
          drawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="flex items-center px-6 pt-[26px]">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-brand text-white">
              <HotelIcon className="h-5 w-5" />
            </span>
            <span className="ml-[10px] text-[18px] font-bold leading-[27px] text-ink">
              RISE
            </span>
          </div>

          <p className="mt-[33px] px-6 text-[10px] font-bold leading-[15px] tracking-[1.4px] text-muted">
            PANEL PENGELOLA
          </p>

          <nav className="mt-4 flex flex-col gap-2 px-4" aria-label="Navigasi pengelola">
            {DASHBOARD_NAV.map((item) => {
              const Icon = NAV_ICONS[item.icon] ?? GridIcon
              const active = item.id === (activeNav ?? DASHBOARD_ACTIVE_NAV)
              const to = NAV_ROUTES[item.id]

              const className = `flex h-[46px] w-[208px] items-center rounded-md pl-[14px] text-[12px] leading-[18px] transition ${
                active
                  ? 'bg-brand-soft font-semibold text-brand'
                  : 'font-semibold text-muted hover:bg-brand-soft'
              }`

              if (to) {
                return (
                  <Link
                    key={item.id}
                    to={to}
                    onClick={() => setDrawerOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={className}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span className="ml-[12px] whitespace-nowrap">{item.label}</span>
                  </Link>
                )
              }

              return (
                <a
                  key={item.id}
                  href="#"
                  onClick={(event) => event.preventDefault()}
                  aria-current={active ? 'page' : undefined}
                  className={className}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="ml-[12px] whitespace-nowrap">{item.label}</span>
                </a>
              )
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-line pt-4 pb-[24px]">
          <p className="mx-6 mt-[17px] text-[12px] font-bold leading-[18px] text-ink">
            Akun Pengelola
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="mx-4 mt-[18px] flex h-[44px] items-center rounded-md pl-[14px] text-[13px] font-semibold leading-[19.5px] text-muted transition hover:bg-brand-soft"
          >
            <LogoutIcon className="h-5 w-5 shrink-0" />
            <span className="ml-[12px]">Keluar</span>
          </button>
        </div>
      </aside>

      <div className="md:ml-64 flex min-h-screen flex-col">
        <Topbar title={title} onMenuClick={() => setDrawerOpen(true)} />
        <main className="flex-1 min-w-0 bg-surface-page px-4 py-7 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}