import QuickAccessCard from '../components/dashboard/QuickAccessCard'
import ReservationTable from '../components/dashboard/ReservationTable'
import RoomSummaryCard from '../components/dashboard/RoomSummaryCard'
import StatCard from '../components/dashboard/StatCard'
import ArrowLinkButton from '../components/ui/ArrowLinkButton'
import DashboardLayout from '../layouts/DashboardLayout'
import {
  DASHBOARD_STATS,
  QUICK_ACCESS,
  RECENT_RESERVATIONS,
  ROOM_SUMMARY,
} from '../utils/constants'

const QUICK_ACCESS_ROUTES = {
  'tipe-kamar': '/tipe-kamar',
  kamar: '/kamar',
  fasilitas: '/fasilitas',
  reservasi: '/admin/reservasi',
  pembayaran: '/admin/pembayaran',
}

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <section>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-[30px] font-bold leading-[45px] text-dashboard-ink">Dashboard</h1>
            <p className="mt-[4px] text-[14px] font-normal leading-[21px] text-dashboard-muted">
              Pantau reservasi dan kelola operasional dalam satu tempat.
            </p>
          </div>
          <div className="flex h-10 w-fit shrink-0 items-center rounded-full bg-white px-[22px]">
            <span className="text-[13px] font-semibold leading-[19.5px] text-dashboard-muted">
              Selasa, 1 Desember 2026
            </span>
          </div>
        </div>

        <div className="mt-[18px] flex h-[64px] items-start justify-between rounded-[20px] bg-dashboard-soft pl-5 pr-4 pt-[11px]">
          <div>
            <p className="text-[14px] font-bold leading-[21px] text-dashboard-deep">
              Selamat datang kembali, Pengelola!
            </p>
            <p className="mt-[2px] text-[12px] font-normal leading-[18px] text-dashboard-muted">
              Ada 5 reservasi menunggu pembayaran hari ini.
            </p>
          </div>
          <ArrowLinkButton to="/admin/reservasi?status=pending" className="mt-[1px]">Tinjau Reservasi</ArrowLinkButton>
        </div>
      </section>

      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Statistik operasional">
        {DASHBOARD_STATS.map((stat) => (
          <StatCard key={stat.id} {...stat} />
        ))}
      </section>

      <section className="mt-7" aria-label="Akses cepat">
        <h2 className="text-[18px] font-bold leading-[27px] text-dashboard-ink">Akses Cepat</h2>
        <p className="mt-[3px] text-[12px] font-normal leading-[18px] text-dashboard-muted">
          Kelola seluruh kebutuhan properti Anda.
        </p>
        <div className="mt-[17px] grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
{QUICK_ACCESS.map((item) => (
          <QuickAccessCard
            key={item.id}
            {...item}
            to={QUICK_ACCESS_ROUTES[item.id]}
          />
        ))}
        </div>
      </section>

      <section className="mt-7 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]" aria-label="Ringkasan operasional">
        <ReservationTable rows={RECENT_RESERVATIONS} to="/admin/reservasi" />
        <RoomSummaryCard summary={ROOM_SUMMARY} />
      </section>
    </DashboardLayout>
  )
}
