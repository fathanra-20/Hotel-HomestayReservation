import { Link } from 'react-router-dom'
import ReservasiStatusBadge from '../reservasi/ReservasiStatusBadge'
import { RESERVATION_STATUS } from '../../constants/reservationStatus'
import { addDays, daysBetween, formatDateNumeric, formatDayLabel, todayYmd } from '../../utils/formatDate'

const CALENDAR_STATUSES = new Set(['pending', 'confirmed', 'checked_in'])

function shortMonth(value) {
  const year = Number(value.slice(0, 4))
  const month = Number(value.slice(5, 7))
  const day = Number(value.slice(8, 10))
  const label = new Intl.DateTimeFormat('id-ID', {
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day))).replace(/\./g, '')
  return label.charAt(0).toUpperCase() + label.slice(1)
}

function formatRangeLabel(startDate, endDate) {
  const startDay = startDate.slice(8, 10)
  const endDay = endDate.slice(8, 10)
  const startMonth = shortMonth(startDate)
  const endMonth = shortMonth(endDate)
  const startYear = startDate.slice(0, 4)
  const endYear = endDate.slice(0, 4)

  if (startYear === endYear && startMonth === endMonth) {
    return `${startDay} - ${endDay} ${startMonth} ${startYear}`
  }
  if (startYear === endYear) {
    return `${startDay} ${startMonth} - ${endDay} ${endMonth} ${startYear}`
  }
  return `${startDay} ${startMonth} ${startYear} - ${endDay} ${endMonth} ${endYear}`
}

function reservationsForRoom(roomId, reservations) {
  return reservations.filter(
    (reservation) => reservation.room_id === roomId && CALENDAR_STATUSES.has(reservation.status)
  )
}

function buildSegments(room, reservations, rangeStart, rangeEnd, days) {
  const active = reservationsForRoom(room.id, reservations)
    .map((reservation) => {
      const start = reservation.check_in > rangeStart ? reservation.check_in : rangeStart
      const reservationLastDay = addDays(reservation.check_out, -1)
      const end = reservationLastDay < rangeEnd ? reservationLastDay : rangeEnd
      const startIndex = daysBetween(rangeStart, start)
      const endIndex = daysBetween(rangeStart, end)
      return {
        ...reservation,
        startIndex,
        endIndex,
        span: endIndex - startIndex + 1,
        startClipped: reservation.check_in < rangeStart,
        endClipped: reservation.check_out > addDays(rangeEnd, 1),
      }
    })
    .filter((reservation) => reservation.startIndex <= reservation.endIndex)
    .filter((reservation) => reservation.startIndex < days && reservation.endIndex >= 0)
    .sort((a, b) => a.startIndex - b.startIndex)

  const segments = []
  let cursor = 0

  for (const reservation of active) {
    const startIndex = Math.max(0, reservation.startIndex)
    const endIndex = Math.min(days - 1, reservation.endIndex)
    if (startIndex > cursor) {
      segments.push({ type: 'empty', key: `empty-${cursor}`, span: startIndex - cursor, startIndex: cursor })
    }
    segments.push({
      type: 'reservation',
      key: `reservation-${reservation.id}`,
      ...reservation,
      startIndex,
      endIndex,
      span: endIndex - startIndex + 1,
    })
    cursor = endIndex + 1
  }

  if (cursor < days) {
    segments.push({ type: 'empty', key: `empty-${cursor}`, span: days - cursor, startIndex: cursor })
  }

  return segments
}

function Chevron({ direction }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-3 w-3 shrink-0 ${direction === 'left' ? 'mr-auto' : 'ml-auto'}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={direction === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} />
    </svg>
  )
}

function Segment({ reservation }) {
  const status = RESERVATION_STATUS[reservation.status]
  const title = `${reservation.booking_code} - ${reservation.user_name} - ${formatDateNumeric(reservation.check_in)} - ${formatDateNumeric(reservation.check_out)} - ${status?.label ?? reservation.status}`
  const to = `/admin/reservasi?search=${encodeURIComponent(reservation.booking_code)}`

  return (
    <Link
      to={to}
      title={title}
      aria-label={title}
      className={`group relative m-0.5 flex h-11 w-[calc(100%-4px)] min-w-0 flex-col justify-center overflow-hidden rounded-md px-2 transition ${status?.calendarClass ?? 'bg-dashboard-soft text-dashboard-ink'} ${reservation.startClipped ? 'rounded-l-none' : 'rounded-l-md'} ${reservation.endClipped ? 'rounded-r-none' : 'rounded-r-md'}`}
    >
      {reservation.startClipped && <Chevron direction="left" />}
      {reservation.endClipped && <Chevron direction="right" />}
      <span className="block truncate text-xs font-semibold">{reservation.user_name}</span>
      <span className="block truncate text-[10px] opacity-70">{reservation.booking_code}</span>
      <span className="pointer-events-none absolute left-0 top-[calc(100%+6px)] z-50 hidden w-56 rounded-lg border border-dashboard-line bg-white p-3 text-left text-dashboard-ink shadow-lg group-hover:block group-focus-visible:block">
        <span className="block truncate font-bold">{reservation.booking_code}</span>
        <span className="mt-1 block truncate text-xs">{reservation.user_name}</span>
        <span className="mt-1 block text-xs">{formatDateNumeric(reservation.check_in)} - {formatDateNumeric(reservation.check_out)}</span>
        <span className="mt-2 block"><ReservasiStatusBadge status={reservation.status} /></span>
      </span>
    </Link>
  )
}

export default function AvailabilityGrid({ rooms, reservations, startDate, days = 7 }) {
  const rangeStart = startDate
  const rangeEnd = addDays(startDate, days - 1)
  const rangeDates = Array.from({ length: days }, (_, index) => addDays(startDate, index))
  const today = todayYmd()

  return (
    <section className="rounded-[24px] border border-dashboard-line bg-white p-5">
      <p className="mb-3 text-sm font-semibold text-dashboard-ink">{formatRangeLabel(rangeStart, rangeEnd)}</p>

      <div className="max-h-[calc(100vh-380px)] min-h-[320px] w-full overflow-y-auto overflow-x-hidden">
        <table className="w-full table-fixed border-collapse text-xs shadow-none">
          <colgroup>
            <col className="w-[16%]" />
            {rangeDates.map((day) => {
              const isToday = day === today
              return (
                <col
                  key={day}
                  className={`w-[12%] ${isToday ? 'bg-dashboard-soft/40' : 'bg-white'}`}
                />
              )
            })}
          </colgroup>
          <thead className="sticky top-0 z-10 bg-white">
            <tr>
              <th className="sticky left-0 top-0 z-30 h-12 border-x border-t border-b-0 border-dashboard-line bg-white px-2 text-center font-semibold text-dashboard-muted shadow-none">
                Kamar
              </th>
              {rangeDates.map((day) => {
                const isToday = day === today
                return (
                  <th
                    key={day}
                    className={`sticky top-0 z-20 h-12 border-x border-t border-b-0 border-dashboard-line px-1 text-center shadow-none ${
                      isToday ? 'bg-dashboard-soft/40 text-dashboard-ink' : 'bg-white text-dashboard-ink'
                    }`}
                  >
                    <span className={`mx-auto block w-7 rounded-full py-0.5 text-[10px] leading-tight ${isToday ? 'bg-dashboard-soft text-brand' : ''}`}>
                      {formatDayLabel(day)}
                    </span>
                    <span className={`mx-auto mt-0.5 block w-7 rounded-full py-0.5 text-[11px] font-semibold leading-tight ${isToday ? 'bg-dashboard-soft text-brand' : ''}`}>
                      {day.slice(8, 10)}
                    </span>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {rooms.map((room) => {
              if (room.status === 'Maintenance') {
                return (
                  <tr key={room.id} className="h-[60px] min-h-[60px]">
                    <td className="sticky left-0 z-10 border border-dashboard-line bg-white px-2 text-center align-middle">
                      <span className="block truncate text-center font-semibold">{room.room_number}</span>
                      <span className="block truncate text-center text-[10px] text-dashboard-muted">{room.room_type_name}</span>
                    </td>
                    <td colSpan={days} className="border border-dashboard-line p-1">
                      <span className="m-0.5 flex h-11 items-center justify-center truncate rounded-md bg-slate-200 px-2 text-xs font-semibold text-slate-600">
                        Maintenance
                      </span>
                    </td>
                  </tr>
                )
              }

              const segments = buildSegments(room, reservations, rangeStart, rangeEnd, days)

              return (
                <tr key={room.id} className="h-[60px] min-h-[60px]">
                  <td className="sticky left-0 z-10 border border-dashboard-line bg-white px-2 text-center align-middle">
                    <span className="block truncate text-center font-semibold">{room.room_number}</span>
                    <span className="block truncate text-center text-[10px] text-dashboard-muted">{room.room_type_name}</span>
                  </td>
                  {segments.map((segment) => (
                    <td
                      key={segment.key}
                      colSpan={segment.span}
                      className="relative border border-dashboard-line bg-white p-0 align-middle"
                    >
                      {segment.type === 'reservation' ? <Segment reservation={segment} /> : null}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
