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
}

const NAV_ICONS = {
  grid: GridIcon,
  layers: LayersIcon,
  bed: BedIcon,
  facility: FacilityIcon,
  calendar: CalendarIcon,
  wallet: WalletIcon,
}

function Sidebar({ activeNav }) {
  return (
    <aside className="flex min-h-screen w-[240px] shrink-0 flex-col bg-white">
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

      <div className="mt-auto pb-[24px]">
        <div className="mx-6 h-px bg-dashboard-line" />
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

function Topbar({ title = 'Dashboard' }) {
  return (
    <header className="flex h-[80px] shrink-0 items-center border-b border-dashboard-line bg-white px-4 sm:px-6 lg:px-8">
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
  return (
    <div className="flex min-h-screen w-full bg-dashboard-page">
      <Sidebar activeNav={activeNav} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title={title} />
        <main className="w-full flex-1 px-4 py-7 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}
