import Skeleton from '../ui/Skeleton'
import ReservationStatusBadge from './ReservasiStatusBadge'
import { formatRupiah } from '../../utils/format'
import { formatDateRange } from '../../utils/formatDate'

const COLUMNS = [
  { label: 'Kode Booking' },
  { label: 'Pelanggan' },
  { label: 'Kamar' },
  { label: 'Menginap' },
  { label: 'Total' },
  { label: 'Status' },
  { label: 'Aksi', align: 'text-center' },
]

const CELL_CLASS = 'px-3 py-3 align-middle'
const HEADER_CLASS =
  'bg-dashboard-soft px-3 py-3 text-left text-sm font-semibold leading-[16.5px] whitespace-nowrap align-middle'

function TableHeader() {
  return (
    <thead>
      <tr className="text-dashboard-muted">
        {COLUMNS.map((column, index) => (
          <th
            key={column.label}
            className={`${HEADER_CLASS} ${column.align ?? ''} ${
              index === 0 ? 'rounded-l-[10px]' : ''
            } ${index === COLUMNS.length - 1 ? 'rounded-r-[10px]' : ''}`}
          >
            {column.label}
          </th>
        ))}
      </tr>
    </thead>
  )
}

export default function ReservationsTable({ rows, loading, onOpenDetail }) {
  return (
    <section className="rounded-2xl border border-dashboard-line bg-white">
      <div className="px-[23px] pt-[19px]">
        <h2 className="font-display text-[18px] font-bold leading-[27px] text-dashboard-ink">
          Daftar Reservasi
        </h2>
        <p className="mt-[2px] text-sm font-normal leading-[16.5px] text-dashboard-muted">
          Pantau dan perbarui status reservasi pelanggan.
        </p>
      </div>

      <div className="px-[23px] py-[18px]">
        <div className="w-full overflow-x-auto lg:overflow-x-visible">
          <table className="w-full table-fixed border-separate border-spacing-0 text-sm">
            <colgroup>
              <col className="w-[17%]" />
              <col className="w-[16%]" />
              <col className="w-[9%]" />
              <col className="w-[20%]" />
              <col className="w-[13%]" />
              <col className="w-[13%]" />
              <col className="w-[12%]" />
            </colgroup>

            <TableHeader />

            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, index) => (
                  <tr key={index} className="h-16 border-b border-dashboard-line">
                    <td className={CELL_CLASS}>
                      <Skeleton className="h-4 w-24" />
                    </td>
                    <td className={CELL_CLASS}>
                      <Skeleton className="h-4 w-28" />
                    </td>
                    <td className={CELL_CLASS}>
                      <div className="space-y-1">
                        <Skeleton className="h-4 w-10" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </td>
                    <td className={CELL_CLASS}>
                      <div className="space-y-1">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-12" />
                      </div>
                    </td>
                    <td className={CELL_CLASS}>
                      <Skeleton className="h-4 w-24" />
                    </td>
                    <td className={CELL_CLASS}>
                      <Skeleton className="h-6 w-20 rounded-full" />
                    </td>
                    <td className={`${CELL_CLASS} text-center`}>
                      <Skeleton className="mx-auto h-9 w-16 rounded-md" />
                    </td>
                  </tr>
                ))
              ) : rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={COLUMNS.length}
                    className="px-3 py-8 text-center text-sm text-dashboard-muted"
                  >
                    Tidak ada data reservasi.
                  </td>
                </tr>
              ) : (
                rows.map((reservation) => (
                  <tr
                    key={reservation.reservation_id}
                    className="h-16 border-b border-dashboard-line"
                  >
                    <td className={CELL_CLASS}>
                      <button
                        type="button"
                        onClick={() => onOpenDetail(reservation)}
                        className="whitespace-nowrap font-semibold text-dashboard-deep transition hover:underline"
                      >
                        {reservation.booking_code}
                      </button>
                    </td>

                    <td className={CELL_CLASS}>
                      <span
                        className="block truncate font-semibold text-dashboard-ink"
                        title={reservation.user_name}
                      >
                        {reservation.user_name}
                      </span>
                    </td>

                    <td className={CELL_CLASS}>
                      <span className="block font-semibold text-dashboard-ink">
                        {reservation.room_number}
                      </span>
                      <span
                        className="block truncate text-xs text-dashboard-muted"
                        title={reservation.room_type_name}
                      >
                        {reservation.room_type_name}
                      </span>
                    </td>

                    <td className={CELL_CLASS}>
                      <p className="whitespace-nowrap font-medium tabular-nums text-dashboard-ink">
                        {formatDateRange(
                          reservation.check_in,
                          reservation.check_out,
                        )}
                      </p>
                      <p className="text-xs text-dashboard-muted">
                        {reservation.total_nights} malam
                      </p>
                    </td>

                    <td
                      className={`${CELL_CLASS} whitespace-nowrap font-semibold text-dashboard-ink`}
                    >
                      {formatRupiah(reservation.total_price)}
                    </td>

                    <td className={CELL_CLASS}>
                      <ReservationStatusBadge status={reservation.status} />
                    </td>

                    <td className={`${CELL_CLASS} text-center`}>
                      <button
                        type="button"
                        onClick={() => onOpenDetail(reservation)}
                        className="h-9 whitespace-nowrap rounded-md bg-surface-field px-4 text-xs font-bold text-ink transition hover:bg-brand-soft focus:outline-none focus:ring-2 focus:ring-brand/40"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="h-[4px]" />
    </section>
  )
}