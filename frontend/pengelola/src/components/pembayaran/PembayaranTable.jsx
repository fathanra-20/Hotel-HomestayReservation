import Skeleton from '../ui/Skeleton'
import PembayaranStatusBadge, { methodLabel } from './PembayaranStatusBadge'
import { formatRupiah } from '../../utils/format'
import { formatDateTimeNumeric } from '../../utils/formatDate'

const COLUMNS = [
  { label: 'Kode Booking', width: 'w-[20%]' },
  { label: 'Pelanggan', width: 'w-[19%]' },
  { label: 'Metode', width: 'w-[14%]' },
  { label: 'Nominal', width: 'w-[16%]', align: 'text-right' },
  { label: 'Status', width: 'w-[13%]' },
  { label: 'Waktu Bayar', width: 'w-[18%]' },
]

const CELL = 'px-3 py-3 align-middle'
const HEADER = 'bg-dashboard-soft px-3 py-3 text-left text-sm font-semibold leading-[16.5px] whitespace-nowrap align-middle'

function TableHeader() {
  return (
    <thead>
      <tr className="text-dashboard-muted">
        {COLUMNS.map((column, index) => (
          <th
            key={column.label}
            className={`${HEADER} ${column.width} ${column.align ?? ''} ${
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

export default function PembayaranTable({ rows, loading }) {
  return (
    <section className="rounded-2xl border border-dashboard-line bg-white">
      <div className="px-[23px] pt-[19px]">
        <h2 className="font-display text-[18px] font-bold leading-[27px] text-dashboard-ink">Daftar Pembayaran</h2>
        <p className="mt-[2px] text-sm font-normal leading-[16.5px] text-dashboard-muted">
          Daftar pembayaran terbaru. Data hanya ditampilkan dan tidak dapat diubah di sini.
        </p>
      </div>

      <div className="px-[23px] py-[18px]">
        <div className="w-full overflow-x-auto lg:overflow-x-visible">
          <table className="w-full table-fixed border-separate border-spacing-0 text-sm">
            <colgroup>
              {COLUMNS.map((column) => (
                <col key={column.label} className={column.width} />
              ))}
            </colgroup>
            <TableHeader />
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, index) => (
                  <tr key={index} className="h-16 border-b border-dashboard-line">
                    <td className={CELL}><Skeleton className="h-4 w-24" /></td>
                    <td className={CELL}><Skeleton className="h-4 w-28" /></td>
                    <td className={CELL}><Skeleton className="h-4 w-20" /></td>
                    <td className={CELL}><Skeleton className="ml-auto h-4 w-24" /></td>
                    <td className={CELL}><Skeleton className="h-6 w-20 rounded-full" /></td>
                    <td className={CELL}><Skeleton className="h-4 w-28" /></td>
                  </tr>
                ))
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={COLUMNS.length} className="px-3 py-8 text-center text-sm text-dashboard-muted">
                    Tidak ada data pembayaran.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className="h-16 border-b border-dashboard-line">
                    <td className={CELL}>
                      <span className="block truncate whitespace-nowrap font-semibold text-dashboard-deep" title={row.booking_code}>
                        {row.booking_code}
                      </span>
                    </td>
                    <td className={CELL}>
                      <span className="block truncate font-semibold text-dashboard-ink" title={row.user_name}>
                        {row.user_name}
                      </span>
                    </td>
                    <td className={CELL}>
                      <span className="block truncate font-medium text-dashboard-ink" title={methodLabel(row.method)}>
                        {methodLabel(row.method)}
                      </span>
                    </td>
                    <td className={`${CELL} whitespace-nowrap text-right font-semibold tabular-nums text-dashboard-ink`}>
                      {formatRupiah(row.amount)}
                    </td>
                    <td className={CELL}>
                      <PembayaranStatusBadge status={row.status} />
                    </td>
                    <td className={`${CELL} whitespace-nowrap tabular-nums text-[12px] text-dashboard-ink`}>
                      {row.status === 'pending'
                        ? 'Bayar Di Resepsionis'
                        : row.status === 'refunded'
                          ? 'Dana Dikembalikan'
                          : formatDateTimeNumeric(row.paid_at)}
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
