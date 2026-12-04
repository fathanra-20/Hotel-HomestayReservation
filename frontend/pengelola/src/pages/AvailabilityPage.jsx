import { useEffect, useState } from 'react'
import AvailabilityFilterBar from '../components/availability/AvailabilityFilterBar'
import AvailabilityGrid from '../components/availability/AvailabilityGrid'
import AvailabilityLegend from '../components/availability/AvailabilityLegend'
import Skeleton from '../components/ui/Skeleton'
import DashboardLayout from '../layouts/DashboardLayout'
import useAvailability from '../hooks/useAvailability'
import { addDays, todayYmd } from '../utils/formatDate'

const DAYS = 7

function CalendarSkeleton() {
  return (
    <section className="rounded-2xl border border-dashboard-line bg-white p-5">
      <Skeleton className="mb-4 h-5 w-40" />
      <div className="grid gap-2">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="grid grid-cols-[minmax(0,16%)_repeat(7,minmax(0,1fr))] gap-1">
            <Skeleton className="h-[60px]" />
            {Array.from({ length: 7 }).map((__, cellIndex) => <Skeleton key={cellIndex} className="h-[60px]" />)}
          </div>
        ))}
      </div>
    </section>
  )
}

export default function AvailabilityPage() {
  const [roomTypeId, setRoomTypeId] = useState('all')
  const [startDate, setStartDate] = useState(() => todayYmd())
  const { data, roomTypes, loading, error, retry } = useAvailability({ startDate, days: DAYS, roomTypeId })

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Ketersediaan Kamar - RISE'
    return () => {
      document.title = previousTitle
    }
  }, [])

  function resetFilter() {
    setRoomTypeId('all')
    setStartDate(todayYmd())
  }

  return (
    <DashboardLayout title="Ketersediaan Kamar" activeNav="ketersediaan">
      <div className="flex flex-col gap-4">
        <section>
          <h1 className="font-display text-[30px] font-bold leading-[45px] text-dashboard-ink">Ketersediaan Kamar</h1>
          <p className="mt-[4px] text-[14px] font-normal leading-[21px] text-dashboard-muted">
            Pantau kamar terisi dan kosong per tanggal.
          </p>
        </section>

        <AvailabilityFilterBar
          roomTypes={roomTypes}
          roomTypeId={roomTypeId}
          startDate={startDate}
          onRoomTypeChange={setRoomTypeId}
          onStartDateChange={(value) => setStartDate(value || todayYmd())}
          onPrevious={() => setStartDate((current) => addDays(current, -7))}
          onToday={() => setStartDate(todayYmd())}
          onNext={() => setStartDate((current) => addDays(current, 7))}
        />

        {error ? (
          <div className="rounded-2xl border border-dashboard-line bg-white px-[23px] py-[32px] text-center">
            <p className="text-[13px] text-danger">{error}</p>
            <button type="button" onClick={retry} className="mt-4 h-10 rounded-md bg-brand px-[18px] text-[12px] font-bold leading-[18px] text-white transition hover:bg-brand-hover focus:outline-none focus:ring-2 focus:ring-brand/40">
              Coba Lagi
            </button>
          </div>
        ) : loading ? (
          <CalendarSkeleton />
        ) : data.rooms.length === 0 ? (
          <div className="rounded-2xl border border-dashboard-line bg-white px-[23px] py-[32px] text-center">
            <p className="text-sm text-dashboard-muted">Tidak ada kamar untuk filter ini</p>
            <button type="button" onClick={resetFilter} className="mt-4 h-10 rounded-md bg-brand px-[18px] text-[12px] font-bold leading-[18px] text-white transition hover:bg-brand-hover focus:outline-none focus:ring-2 focus:ring-brand/40">
              Reset Filter
            </button>
          </div>
        ) : (
          <AvailabilityGrid rooms={data.rooms} reservations={data.reservations} startDate={startDate} days={DAYS} />
        )}

        <AvailabilityLegend />
      </div>
    </DashboardLayout>
  )
}
