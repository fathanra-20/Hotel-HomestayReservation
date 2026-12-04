import Badge from '../ui/Badge'

const money = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

export default function KamarDetailModal({ open, item, onClose }) {
  if (!open || !item) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-dashboard-ink/40 px-4 py-6">
      <div className="w-full max-w-[520px] rounded-2xl border border-dashboard-line bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-[18px] font-bold leading-[27px] text-dashboard-ink">Detail Kamar</h2>
            <p className="mt-[2px] text-[11px] leading-[16.5px] text-dashboard-muted">
              Informasi lengkap kamar.
            </p>
          </div>
          <button type="button" onClick={onClose} className="h-8 rounded-md bg-surface-field px-[12px] text-[11px] font-bold leading-[16.5px] text-ink transition hover:bg-brand-soft focus:outline-none focus:ring-2 focus:ring-brand/40">
            Tutup
          </button>
        </div>

        {item.foto && (
          <div className="mt-[18px] overflow-hidden rounded-2xl border border-dashboard-line">
            <img src={item.foto} alt={`Foto kamar ${item.nomorKamar}`} className="h-44 w-full object-cover" />
          </div>
        )}

        <dl className="mt-[18px] grid gap-3">
          <div className="flex items-start justify-between gap-4 border-b border-dashboard-line pb-[10px]">
            <dt className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Nama kamar</dt>
            <dd className="text-[12px] font-bold leading-[18px] text-dashboard-ink">{item.name || `Kamar ${item.nomorKamar}`}</dd>
          </div>
          <div className="flex items-start justify-between gap-4 border-b border-dashboard-line pb-[10px]">
            <dt className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Nomor kamar</dt>
            <dd className="text-[12px] font-bold leading-[18px] text-dashboard-ink">{item.nomorKamar}</dd>
          </div>
          <div className="flex items-start justify-between gap-4 border-b border-dashboard-line pb-[10px]">
            <dt className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Tipe kamar</dt>
            <dd className="text-[12px] font-bold leading-[18px] text-dashboard-ink">{item.tipeKamar}</dd>
          </div>
          <div className="flex items-start justify-between gap-4 border-b border-dashboard-line pb-[10px]">
            <dt className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Harga per malam</dt>
            <dd className="text-[12px] font-bold leading-[18px] text-dashboard-ink">{money.format(item.hargaPermalam)}</dd>
          </div>
          <div className="flex items-start justify-between gap-4 border-b border-dashboard-line pb-[10px]">
            <dt className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Status</dt>
            <dd>
              <Badge className={item.status === 'Aktif' ? 'bg-status-confirmed-bg text-status-confirmed-text' : 'bg-status-pending-bg text-status-pending-text'}>
                {item.status}
              </Badge>
            </dd>
          </div>
          <div>
            <dt className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Reservasi aktif</dt>
            <dd className="mt-[6px] text-[12px] leading-[18px] text-dashboard-ink">
              {item.reservasiAktif ? 'Ada reservasi aktif' : 'Tidak ada reservasi aktif'}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  )
}