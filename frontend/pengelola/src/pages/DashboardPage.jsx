import { useEffect, useState } from 'react'
import QuickAccessCard from '../components/dashboard/QuickAccessCard'
import ReservationTable from '../components/dashboard/ReservationTable'
import RoomSummaryCard from '../components/dashboard/RoomSummaryCard'
import StatCard from '../components/dashboard/StatCard'
import ArrowLinkButton from '../components/ui/ArrowLinkButton'
import DashboardLayout from '../layouts/DashboardLayout'
import { listReservasi, refreshReservasi } from '../services/reservasiService'
import { listKamar, refreshKamar } from '../services/kamarService'
import { formatRupiah } from '../utils/format'
import {
  QUICK_ACCESS,
} from '../utils/constants'

const QUICK_ACCESS_ROUTES = {
  'tipe-kamar': '/tipe-kamar',
  kamar: '/kamar',
  fasilitas: '/fasilitas',
  reservasi: '/admin/reservasi',
  pembayaran: '/admin/pembayaran',
  ketersediaan: '/admin/ketersediaan',
}

function getWibYmd(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const year = parts.find((part) => part.type === 'year')?.value
  const month = parts.find((part) => part.type === 'month')?.value
  const day = parts.find((part) => part.type === 'day')?.value
  return `${year}-${month}-${day}`
}

function getWibYm(date = new Date()) {
  return getWibYmd(date).slice(0, 7)
}

export default function DashboardPage() {
  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [cashPaymentSummary, setCashPaymentSummary] = useState({ count: 0, total: 0 })
  const [dashboardStats, setDashboardStats] = useState([])
  const [recentReservations, setRecentReservations] = useState([])
  const [reservationsTodayCount, setReservationsTodayCount] = useState(0)
  const [roomSummary, setRoomSummary] = useState({
    occupancy: '0%',
    caption: '0 dari 0 kamar terisi',
    segments: [
      { id: 'terisi', label: 'Terisi', count: '0 Kamar', tone: 'brand', flex: 0 },
      { id: 'tersedia', label: 'Tersedia', count: '0 Kamar', tone: 'available', flex: 0 },
      { id: 'perawatan', label: 'Dalam Perawatan', count: '0 Kamar', tone: 'warning', flex: 0 },
    ],
  })

  useEffect(() => {
    function updateDashboardData() {
      const reservations = listReservasi()
      const rooms = listKamar()
      const todayYmd = getWibYmd()
      const currentYm = getWibYm()

      const reservationsToday = reservations.filter((reservation) => reservation.check_in === todayYmd)
      const checkedInToday = reservationsToday.filter((reservation) => reservation.status === 'checked_in').length

      const maintenanceRooms = rooms.filter((room) => room.status === 'Maintenance')
      const maintenanceIds = new Set(maintenanceRooms.map((room) => room.id))
      const maintenanceNumbers = new Set(maintenanceRooms.map((room) => String(room.nomorKamar)))
      const occupiedRoomNumbers = new Set(
        reservations
          .filter((reservation) =>
            ['pending', 'confirmed', 'checked_in'].includes(reservation.status) &&
            reservation.check_in <= todayYmd &&
            reservation.check_out > todayYmd
          )
          .map((reservation) => String(reservation.room_number))
          .filter((roomNumber) => !maintenanceNumbers.has(roomNumber)),
      )
      const occupiedCount = rooms.filter(
        (room) => !maintenanceIds.has(room.id) && occupiedRoomNumbers.has(String(room.nomorKamar)),
      ).length
      const maintenanceCount = maintenanceRooms.length
      const availableCount = Math.max(0, rooms.length - occupiedCount - maintenanceCount)

      const pendingCashReservations = reservations.filter(
        (reservation) =>
          reservation.status === 'pending' &&
          reservation.payment?.method === 'tunai' &&
          reservation.payment?.status === 'pending',
      )

      setCashPaymentSummary({
        count: pendingCashReservations.length,
        total: pendingCashReservations.reduce(
          (sum, reservation) => sum + (Number(reservation.total_price) || 0),
          0,
        ),
      })

      const paymentsThisMonth = reservations.filter((reservation) => {
        if (reservation.payment?.status !== 'paid' || !reservation.payment?.paid_at) return false
        const paidDate = new Date(reservation.payment.paid_at)
        return !Number.isNaN(paidDate.getTime()) && getWibYm(paidDate) === currentYm
      })
      const paymentsThisMonthTotal = paymentsThisMonth.reduce(
        (sum, reservation) => sum + (Number(reservation.total_price) || 0),
        0,
      )

      setDashboardStats([
        {
          id: 'reservasi',
          label: 'Reservasi Hari Ini',
          value: String(reservationsToday.length),
          hint: `${checkedInToday} tamu check-in hari ini`,
          align: 'center',
        },
        {
          id: 'kamar',
          label: 'Kamar Tersedia',
          value: `${availableCount} / ${rooms.length}`,
          hint: `${occupiedCount} terisi · ${maintenanceCount} perawatan`,
          align: 'center',
        },
        {
          id: 'menunggu',
          label: 'Menunggu Pembayaran',
          value: String(pendingCashReservations.length),
          hint: 'Perlu dipantau',
          hintTone: 'warning',
          align: 'center',
        },
        {
          id: 'pembayaran',
          label: 'Pembayaran Bulan Ini',
          value: formatRupiah(paymentsThisMonthTotal),
          hint: 'Dari pembayaran berstatus Lunas',
          align: 'center',
          valueClassName: 'text-[clamp(18px,4vw,25px)] leading-[1.25]',
        },
      ])

      setReservationsTodayCount(reservationsToday.length)
      const recentRows = reservationsToday.length > 0
        ? reservationsToday
        : [...reservations].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

      setRecentReservations(recentRows.slice(0, 4).map((reservation) => ({
        id: reservation.booking_code,
        customer: reservation.user_name,
        room: `${reservation.room_type_name} · ${reservation.room_number}`,
        checkIn: new Intl.DateTimeFormat('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }).format(new Date(`${reservation.check_in}T00:00:00`)),
        status: reservation.status,
      })))

      const occupancy = rooms.length > 0
        ? Math.round((occupiedCount / rooms.length) * 100)
        : 0
      setRoomSummary({
        occupancy: `${occupancy}%`,
        caption: `${occupiedCount} dari ${rooms.length} kamar terisi`,
        segments: [
          { id: 'terisi', label: 'Terisi', count: `${occupiedCount} Kamar`, tone: 'brand', flex: occupiedCount },
          { id: 'tersedia', label: 'Tersedia', count: `${availableCount} Kamar`, tone: 'available', flex: availableCount },
          { id: 'perawatan', label: 'Dalam Perawatan', count: `${maintenanceCount} Kamar`, tone: 'warning', flex: maintenanceCount },
        ],
      })
    }

    async function syncAndUpdateDashboard() {
      try {
        await Promise.all([refreshReservasi(), refreshKamar()])
      } catch {
        // keep the current snapshot when the API is unreachable
      }
      updateDashboardData()
    }

    syncAndUpdateDashboard()
    const intervalId = window.setInterval(syncAndUpdateDashboard, 60000)
    document.addEventListener('visibilitychange', syncAndUpdateDashboard)
    window.addEventListener('storage', syncAndUpdateDashboard)

    return () => {
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', syncAndUpdateDashboard)
      window.removeEventListener('storage', syncAndUpdateDashboard)
    }
  }, [])

  useEffect(() => {
    function updateCurrentDate() {
      setCurrentDate(new Date())
    }

    updateCurrentDate()
    const intervalId = window.setInterval(updateCurrentDate, 60000)
    document.addEventListener('visibilitychange', updateCurrentDate)

    return () => {
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', updateCurrentDate)
    }
  }, [])

  const formattedDate = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(currentDate)

  return (
    <DashboardLayout>
      <section>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="font-display text-[30px] font-bold leading-[45px] text-dashboard-ink">Dashboard</h1>
            <p className="mt-[4px] text-[14px] font-normal leading-[21px] text-dashboard-muted">
              Pantau reservasi dan kelola operasional dalam satu tempat.
            </p>
          </div>
          <div className="flex h-10 w-fit shrink-0 items-center rounded-md bg-white px-[22px]">
            <span className="text-[13px] font-semibold leading-[19.5px] text-dashboard-muted">
              {formattedDate}
            </span>
          </div>
        </div>

        <div className="mt-[18px] flex h-[64px] items-start justify-between rounded-2xl bg-dashboard-soft pl-5 pr-4 pt-[11px]">
          <div>
            <p className="text-[14px] font-bold leading-[21px] text-dashboard-deep">
              Selamat Datang Kembali!
            </p>
            <p className="mt-[2px] text-[12px] font-normal leading-[18px] text-dashboard-muted">
              {cashPaymentSummary.count > 0
                ? `Ada ${cashPaymentSummary.count} pembayaran tunai menunggu pencatatan, total ${formatRupiah(cashPaymentSummary.total)}.`
                : 'Tidak ada pembayaran tunai yang menunggu pencatatan.'}
            </p>
          </div>
          <ArrowLinkButton to="/admin/reservasi?status=pending" className="mt-[1px]">Tinjau Reservasi</ArrowLinkButton>
        </div>
      </section>

      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Statistik operasional">
        {dashboardStats.map((stat) => (
          <StatCard key={stat.id} {...stat} />
        ))}
      </section>

      <section className="mt-7" aria-label="Akses cepat">
        <h2 className="font-display text-[18px] font-bold leading-[27px] text-dashboard-ink">Akses Cepat</h2>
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
        <ReservationTable
          rows={recentReservations}
          totalToday={reservationsTodayCount}
          to="/admin/reservasi"
        />
        <RoomSummaryCard summary={roomSummary} to="/admin/ketersediaan" />
      </section>
    </DashboardLayout>
  )
}
