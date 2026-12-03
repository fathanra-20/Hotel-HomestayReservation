import Badge from '../ui/Badge'
import Skeleton from '../ui/Skeleton'

const money = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

export default function KamarTable({ rows, loading, onEdit, onDelete, onDetail }) {
  if (loading) {
    return (
      <section className="rounded-2xl border border-dashboard-line bg-white">
        <div className="px-[23px] pt-[19px]">
          <h2 className="font-display text-[18px] font-bold leading-[27px] text-dashboard-ink">Daftar Kamar</h2>
          <p className="mt-[2px] text-sm font-normal leading-[16.5px] text-dashboard-muted">
            Kelola unit kamar, tipe, harga, dan status.
          </p>
        </div>
        <div className="px-[23px] py-[18px]">
          <div className="overflow-x-auto w-full">
            <table className="w-full table-fixed border-separate border-spacing-0 text-sm leading-[16.5px]">
              <thead>
                <tr className="h-[34px] text-sm font-semibold leading-[16.5px] text-dashboard-muted">
                  <th className="w-[9%] rounded-l-[10px] bg-dashboard-soft px-[8px] py-[10px] text-left">Foto</th>
                  <th className="w-[20%] bg-dashboard-soft px-[8px] py-[10px] text-left">Kamar</th>
                  <th className="w-[16%] bg-dashboard-soft px-[8px] py-[10px] text-left">Tipe</th>
                  <th className="w-[20%] bg-dashboard-soft px-[8px] py-[10px] text-left">Harga / Malam</th>
                  <th className="w-[15%] bg-dashboard-soft px-[8px] py-[10px] text-left">Status</th>
                  <th className="w-[20%] rounded-r-[10px] bg-dashboard-soft px-[8px] py-[10px] text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="mt-[8px] text-sm leading-[16.5px]">
                {Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index} className="h-[56px] border-b border-dashboard-line">
                    <td className="px-[8px] py-[8px]"><Skeleton className="h-10 w-12 rounded-md" /></td>
                    <td className="px-[8px] py-[8px]"><Skeleton className="h-4 w-16" /></td>
                    <td className="px-[8px] py-[8px]"><Skeleton className="h-4 w-20" /></td>
                    <td className="px-[8px] py-[8px]"><Skeleton className="h-4 w-24" /></td>
                    <td className="px-[8px] py-[8px]"><Skeleton className="h-6 w-20 rounded-full" /></td>
                    <td className="px-[8px] py-[8px]">
                      <div className="flex justify-center gap-2">
                        <Skeleton className="h-8 w-14 rounded-md" />
                        <Skeleton className="h-8 w-16 rounded-md" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="h-[18px]" />
      </section>
    )
  }

  if (rows.length === 0) {
    return (
      <section className="rounded-2xl border border-dashboard-line bg-white">
        <div className="px-[23px] pt-[19px]">
          <h2 className="font-display text-[18px] font-bold leading-[27px] text-dashboard-ink">Daftar Kamar</h2>
          <p className="mt-[2px] text-sm font-normal leading-[16.5px] text-dashboard-muted">
            Kelola unit kamar, tipe, harga, dan status.
          </p>
        </div>
        <div className="px-[23px] py-[32px] text-center text-sm text-dashboard-muted">
          Belum ada data kamar.
        </div>
      </section>
    )
  }

  return (
    <section className="rounded-2xl border border-dashboard-line bg-white">
      <div className="px-[23px] pt-[19px]">
        <h2 className="font-display text-[18px] font-bold leading-[27px] text-dashboard-ink">Daftar Kamar</h2>
        <p className="mt-[2px] text-sm font-normal leading-[16.5px] text-dashboard-muted">
          Kelola unit kamar, tipe, harga, dan status.
        </p>
      </div>

      <div className="px-[23px] py-[18px]">
        <div className="overflow-x-auto w-full">
          <table className="w-full table-fixed border-separate border-spacing-0 text-sm leading-[16.5px]">
            <thead>
              <tr className="h-[34px] text-sm font-semibold leading-[16.5px] text-dashboard-muted">
                <th className="w-[9%] rounded-l-md bg-dashboard-soft px-[8px] py-[10px] text-left">Foto</th>
                <th className="w-[20%] bg-dashboard-soft px-[8px] py-[10px] text-left">Kamar</th>
                <th className="w-[16%] bg-dashboard-soft px-[8px] py-[10px] text-left">Tipe</th>
                <th className="w-[20%] bg-dashboard-soft px-[8px] py-[10px] text-left">Harga / Malam</th>
                <th className="w-[15%] bg-dashboard-soft px-[8px] py-[10px] text-left">Status</th>
                <th className="w-[20%] rounded-r-md bg-dashboard-soft px-[8px] py-[10px] text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="text-sm leading-[16.5px]">
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-dashboard-line">
                  <td className="px-[8px] py-[10px]">
                    <button type="button" onClick={() => onDetail(row)} className="grid h-10 w-12 place-items-center overflow-hidden rounded-md bg-dashboard-soft focus:outline-none focus:ring-2 focus:ring-brand/40">
                      {row.foto ? (
                        <img src={row.foto} alt={`Foto kamar ${row.nomorKamar}`} className="h-full w-full object-cover" />
                      ) : (
                        <svg viewBox="0 0 24 24" className="h-5 w-5 text-dashboard-muted" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                          <circle cx="8.5" cy="8.5" r="1.5" />
                          <path d="m21 15-5-5L5 21" />
                        </svg>
                      )}
                    </button>
                  </td>
                  <td className="px-[8px] py-[10px]">
                    <button type="button" onClick={() => onDetail(row)} className="w-fit text-left transition hover:underline">
                      <span className="block font-semibold text-dashboard-deep">{row.name || `Kamar ${row.nomorKamar}`}</span>
                      <span className="block text-[12px] font-normal text-dashboard-muted">No. {row.nomorKamar}</span>
                    </button>
                  </td>
                  <td className="px-[8px] py-[10px] text-dashboard-muted">{row.tipeKamar}</td>
                  <td className="px-[8px] py-[10px] font-semibold text-dashboard-ink">{money.format(row.hargaPermalam)}</td>
                  <td className="px-[8px] py-[10px]">
                    <Badge className={`${row.status === 'Aktif' ? 'bg-status-confirmed-bg text-status-confirmed-text' : 'bg-status-pending-bg text-status-pending-text'} text-sm leading-[21px]`}>
                      {row.status}
                    </Badge>
                  </td>
                  <td className="px-[8px] py-[10px]">
                    <div className="flex justify-center gap-2">
                      <button type="button" onClick={() => onEdit(row)} className="h-8 rounded-md bg-surface-field px-[12px] text-sm font-bold leading-[16.5px] text-ink transition hover:bg-brand-soft focus:outline-none focus:ring-2 focus:ring-brand/40">
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(row)}
                        disabled={row.reservasiAktif}
                        title={row.reservasiAktif ? 'Kamar memiliki reservasi aktif' : 'Hapus kamar'}
                        className={`h-8 rounded-md px-[12px] text-sm font-bold leading-[16.5px] transition focus:outline-none focus:ring-2 focus:ring-brand/40 ${
                          row.reservasiAktif
                            ? 'cursor-not-allowed bg-dashboard-soft text-dashboard-muted'
                            : 'bg-danger text-white hover:brightness-95'
                        }`}
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="px-[23px] pb-[18px] md:hidden">
        <div className="space-y-[10px]">
          {rows.map((row) => (
            <article key={row.id} className="rounded-2xl border border-dashboard-line bg-white p-4">
              <div className="flex gap-3">
                <div className="grid h-14 w-14 place-items-center overflow-hidden rounded-md bg-dashboard-soft">
                  {row.foto ? (
                    <img src={row.foto} alt={`Foto kamar ${row.nomorKamar}`} className="h-full w-full object-cover" />
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-5 w-5 text-dashboard-muted" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <path d="m21 15-5-5L5 21" />
                    </svg>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <button type="button" onClick={() => onDetail(row)} className="text-left transition hover:underline">
                      <span className="block text-sm font-bold leading-[19.5px] text-dashboard-deep">{row.name || `Kamar ${row.nomorKamar}`}</span>
                      <span className="block text-[12px] font-normal text-dashboard-muted">No. {row.nomorKamar}</span>
                    </button>
                    <Badge className={`${row.status === 'Aktif' ? 'bg-status-confirmed-bg text-status-confirmed-text' : 'bg-status-pending-bg text-status-pending-text'} text-sm leading-[21px]`}>
                      {row.status}
                    </Badge>
                  </div>
                  <p className="mt-[2px] text-sm leading-[16.5px] text-dashboard-muted">{row.tipeKamar}</p>
                  <p className="mt-[2px] text-sm font-semibold leading-[16.5px] text-dashboard-ink">{money.format(row.hargaPermalam)}</p>
                  <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => onEdit(row)} className="h-8 rounded-md bg-surface-field px-[12px] text-sm font-bold leading-[16.5px] text-ink transition hover:bg-brand-soft focus:outline-none focus:ring-2 focus:ring-brand/40">
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(row)}
                      disabled={row.reservasiAktif}
                      className={`h-8 rounded-md px-[12px] text-sm font-bold leading-[16.5px] transition focus:outline-none focus:ring-2 focus:ring-brand/40 ${
                        row.reservasiAktif
                          ? 'cursor-not-allowed bg-dashboard-soft text-dashboard-muted'
                          : 'bg-danger text-white hover:brightness-95'
                      }`}
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="h-[18px]" />
    </section>
  )
}