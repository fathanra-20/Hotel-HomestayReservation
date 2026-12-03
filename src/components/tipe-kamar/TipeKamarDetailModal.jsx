import Badge from '../ui/Badge'

const money = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

export default function TipeKamarDetailModal({ open, item, onClose }) {
  if (!open || !item) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-dashboard-ink/40 px-4 py-6">
      <div className="w-full max-w-[520px] rounded-2xl border border-dashboard-line bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-[18px] font-bold leading-[27px] text-dashboard-ink">Detail Tipe Kamar</h2>
            <p className="mt-[2px] text-[11px] leading-[16.5px] text-dashboard-muted">
              Informasi lengkap tipe kamar.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 rounded-md bg-surface-field px-[12px] text-[11px] font-bold leading-[16.5px] text-ink transition hover:bg-brand-soft focus:outline-none focus:ring-2 focus:ring-brand/40"
          >
            Tutup
          </button>
        </div>

        {item.image ? (
          <img src={item.image} alt={item.tipeKamar} className="mt-[18px] h-44 w-full rounded-2xl object-cover" />
        ) : null}

        <dl className="mt-[18px] grid gap-3">
          <div className="flex items-start justify-between gap-4 border-b border-dashboard-line pb-[10px]">
            <dt className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Tipe Kamar</dt>
            <dd className="text-[12px] font-bold leading-[18px] text-dashboard-ink">{item.tipeKamar}</dd>
          </div>
          <div className="flex items-start justify-between gap-4 border-b border-dashboard-line pb-[10px]">
            <dt className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Kapasitas</dt>
            <dd className="text-[12px] font-bold leading-[18px] text-dashboard-ink">{item.capacity ?? 1} Tamu</dd>
          </div>
          <div className="flex items-start justify-between gap-4 border-b border-dashboard-line pb-[10px]">
            <dt className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Jumlah Kamar</dt>
            <dd className="text-[12px] font-bold leading-[18px] text-dashboard-ink">{item.jumlahKamar} Kamar</dd>
          </div>
          <div className="flex items-start justify-between gap-4 border-b border-dashboard-line pb-[10px]">
            <dt className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Harga Permalam</dt>
            <dd className="text-[12px] font-bold leading-[18px] text-dashboard-ink">{money.format(item.hargaPermalam)}</dd>
          </div>
          <div className="border-b border-dashboard-line pb-[10px]">
            <dt className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Deskripsi</dt>
            <dd className="mt-[4px] text-[12px] leading-[18px] text-dashboard-ink">{item.description || '-'}</dd>
          </div>
          <div>
            <dt className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Fasilitas</dt>
            <dd className="mt-[6px] flex flex-wrap gap-2">
              {item.fasilitas.length > 0 ? (
                item.fasilitas.map((facility) => (
                  <Badge key={facility} className="!rounded-md bg-dashboard-soft text-dashboard-deep">{facility}</Badge>
                ))
              ) : (
                <span className="text-[12px] leading-[18px] text-dashboard-muted">Tidak Ada Fasilitas</span>
              )}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  )
}