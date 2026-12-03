import { formatRupiah } from '../../utils/format'

const STAT_VALUE_CLASS = 'text-[clamp(18px,4vw,25px)] leading-[1.25]'

export default function PembayaranStatCards({ stats, loading }) {
  const items = [
    {
      id: 'total-pendapatan',
      label: 'Total Pendapatan Bulan Ini',
      value: loading ? '...' : formatRupiah(stats.totalPendapatan),
      hint: 'Dari pembayaran berstatus Lunas',
    },
    {
      id: 'transaksi-lunas',
      label: 'Transaksi Lunas',
      value: loading ? '...' : String(stats.transaksiLunas),
      hint: 'Pembayaran berhasil',
    },
    {
      id: 'pembayaran-tunai',
      label: 'Pembayaran Tunai',
      value: loading ? '...' : String(stats.pembayaranTunai),
      hint: 'Dicatat di resepsionis',
    },
    {
      id: 'pembayaran-dikembalikan',
      label: 'Pembayaran Dikembalikan',
      value: loading ? '...' : String(stats.pembayaranDikembalikan),
      hint: 'Reservasi dibatalkan',
    },
  ]

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Statistik pembayaran">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex h-[108px] w-full min-w-0 flex-col items-center overflow-hidden rounded-2xl border border-dashboard-line bg-white px-[19px] py-4 text-center"
        >
          <p className="max-w-full font-display text-[12px] font-semibold leading-[18px] text-dashboard-muted">{item.label}</p>
          <p className={`mt-1 font-bold text-dashboard-ink ${STAT_VALUE_CLASS}`}>{item.value}</p>
          <p className="mt-1 max-w-full text-[11px] font-normal leading-[17px] text-dashboard-muted">{item.hint}</p>
        </div>
      ))}
    </section>
  )
}
