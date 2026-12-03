import { useState } from 'react'
import { Link } from 'react-router-dom'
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
    <aside className="flex h-full w-64 shrink-0 flex-col bg-white border-r border-slate-200">
      <div>
        <div className="flex items-center px-6 pt-[26px]">
          <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-brand text-white">
            <HotelIcon className="h-5 w-5" />
          </span>
          <span className="ml-[10px] text-[18px] font-bold leading-[27px] text-dashboard-ink">
            ReserveHotel
          </span>
        </div>

        <p className="mt-[33px] px-6 text-[10px] font-bold leading-[15px] tracking-[1.4px] text-dashboard-muted">
          PANEL PENGELOLA
        </p>

        <nav className="mt-4 flex flex-col gap-2 px-4" aria-label="Navigasi pengelola">
          {DASHBOARD_NAV.map((item) => {
            const Icon = NAV_ICONS[item.icon] ?? GridIcon
            const active = item.id === (activeNav ?? DASHBOARD_ACTIVE_NAV)
            const to = NAV_ROUTES[item.id]

            const className = `flex h-[46px] w-[208px] items-center rounded-[14px] pl-[14px] text-[12px] leading-[18px] transition ${
              active
                ? 'bg-brand font-bold text-white'
                : 'font-semibold text-dashboard-muted hover:bg-dashboard-soft'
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

      <div className="mt-auto pt-4 border-t border-slate-100 pb-[24px]">
        <p className="mx-6 mt-[17px] text-[12px] font-bold leading-[18px] text-dashboard-ink">
          Akun Pengelola
        </p>
        <a
          href="#"
          onClick={(event) => event.preventDefault()}
          className="mx-4 mt-[18px] flex h-[44px] items-center rounded-[12px] pl-[14px] text-[13px] font-semibold leading-[19.5px] text-dashboard-muted transition hover:bg-dashboard-soft"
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
    <header className="flex h-[80px] shrink-0 items-center border-b border-dashboard-line bg-white px-4 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onMenuClick}
        className="mr-3 grid h-10 w-10 place-items-center rounded-[12px] text-dashboard-deep transition hover:bg-dashboard-soft md:hidden"
        aria-label="Buka navigasi"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 6h16" />
          <path d="M4 12h16" />
          <path d="M4 18h16" />
        </svg>
      </button>
      <nav className="flex items-center gap-[15px] text-[13px] leading-[19.5px] text-dashboard-muted" aria-label="Breadcrumb">
        <span>Pengelola</span>
        <span>/</span>
        <span className="font-semibold text-dashboard-deep">{title}</span>
      </nav>

      <div className="ml-auto flex h-10 w-fit items-center rounded-full bg-dashboard-soft px-[15px]">
        <ShieldIcon className="h-5 w-5 shrink-0 text-dashboard-deep" />
        <span className="ml-[10px] text-[12px] font-semibold leading-[18px] text-dashboard-deep">
          Akses Pengelola
        </span>
      </div>
    </header>
  )
}

export default function DashboardLayout({ children, title = 'Dashboard', activeNav }) {
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <div className="min-h-screen w-full bg-dashboard-page">
      {drawerOpen && (
        <button
          type="button"
          aria-label="Tutup navigasi"
          className="fixed inset-0 z-40 bg-dashboard-ink/40 md:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 h-screen bg-white border-r border-slate-200 flex flex-col justify-between overflow-y-auto transform transition-transform duration-200 md:translate-x-0 ${
          drawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="flex items-center px-6 pt-[26px]">
            <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-brand text-white">
              <HotelIcon className="h-5 w-5" />
            </span>
            <span className="ml-[10px] text-[18px] font-bold leading-[27px] text-dashboard-ink">
              ReserveHotel
            </span>
          </div>

          <p className="mt-[33px] px-6 text-[10px] font-bold leading-[15px] tracking-[1.4px] text-dashboard-muted">
            PANEL PENGELOLA
          </p>

          <nav className="mt-4 flex flex-col gap-2 px-4" aria-label="Navigasi pengelola">
            {DASHBOARD_NAV.map((item) => {
              const Icon = NAV_ICONS[item.icon] ?? GridIcon
              const active = item.id === (activeNav ?? DASHBOARD_ACTIVE_NAV)
              const to = NAV_ROUTES[item.id]

              const className = `flex h-[46px] w-[208px] items-center rounded-[14px] pl-[14px] text-[12px] leading-[18px] transition ${
                active
                  ? 'bg-brand font-bold text-white'
                  : 'font-semibold text-dashboard-muted hover:bg-dashboard-soft'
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

        <div className="mt-auto pt-4 border-t border-slate-100 pb-[24px]">
          <p className="mx-6 mt-[17px] text-[12px] font-bold leading-[18px] text-dashboard-ink">
            Akun Pengelola
          </p>
          <a
            href="#"
            onClick={(event) => event.preventDefault()}
            className="mx-4 mt-[18px] flex h-[44px] items-center rounded-[12px] pl-[14px] text-[13px] font-semibold leading-[19.5px] text-dashboard-muted transition hover:bg-dashboard-soft"
          >
            <LogoutIcon className="h-5 w-5 shrink-0" />
            <span className="ml-[12px]">Keluar</span>
          </a>
        </div>
      </aside>

      <div className="md:ml-64 flex min-h-screen flex-col">
        <Topbar title={title} onMenuClick={() => setDrawerOpen(true)} />
        <main className="flex-1 min-w-0 bg-slate-50/50 px-4 py-7 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}