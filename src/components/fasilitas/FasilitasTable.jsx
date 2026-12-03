import Skeleton from '../ui/Skeleton'
import { getFacilityIcon } from '../../constants/facilityIcons'

function TipeKamarCell({ row, onManage }) {
  const roomTypes = row.room_types ?? []
  const count = row.room_types_count ?? roomTypes.length

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span
        className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
          count > 0 ? 'bg-surface-field text-ink' : 'bg-surface-field text-muted'
        }`}
      >
        {count} tipe kamar
      </span>
      {roomTypes.map((item) => (
        <span
          key={item.id}
          className="rounded-md bg-brand-soft px-2.5 py-1 text-xs text-brand whitespace-nowrap"
        >
          {item.name}
        </span>
      ))}
      <button
        type="button"
        onClick={() => onManage(row)}
        aria-label={`Atur tipe kamar untuk ${row.name}`}
        className="rounded-md border border-brand/40 px-2.5 py-1 text-xs font-medium text-brand whitespace-nowrap transition hover:bg-brand-soft focus:outline-none focus:ring-2 focus:ring-brand/40"
      >
        + Atur
      </button>
    </div>
  )
}

export default function FasilitasTable({ rows, loading, startIndex = 0, onEdit, onDelete, onManageRoomTypes = () => {} }) {
  if (loading) {
    return (
      <section className="rounded-2xl border border-dashboard-line bg-white">
        <div className="px-[23px] pt-[19px]">
          <h2 className="font-display text-[18px] font-bold leading-[27px] text-dashboard-ink">Daftar Fasilitas</h2>
          <p className="mt-[2px] text-sm font-normal leading-[16.5px] text-dashboard-muted">
            Kelola fasilitas yang tersedia pada properti.
          </p>
        </div>

        <div className="hidden px-[23px] py-[18px] md:block">
          <div className="overflow-x-auto w-full">
            <table className="w-full table-fixed border-separate border-spacing-0 text-sm leading-[16.5px]">
              <thead>
                <tr className="h-[34px] text-sm font-semibold leading-[16.5px] text-dashboard-muted">
                  <th className="w-[7%] rounded-l-md bg-dashboard-soft px-[8px] py-[10px] text-left">No</th>
                  <th className="w-[10%] bg-dashboard-soft px-[8px] py-[10px] text-left">Ikon</th>
                  <th className="w-[23%] bg-dashboard-soft px-[8px] py-[10px] text-left">Nama Fasilitas</th>
                  <th className="w-[42%] bg-dashboard-soft px-[8px] py-[10px] text-left">Jumlah Tipe Kamar</th>
                  <th className="w-[18%] rounded-r-md bg-dashboard-soft px-[8px] py-[10px] text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="text-sm leading-[16.5px]">
                {Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index} className="h-[56px] border-b border-dashboard-line">
                    <td className="px-[8px] py-[8px]"><Skeleton className="h-4 w-6" /></td>
                    <td className="px-[8px] py-[8px]"><Skeleton className="h-10 w-10 rounded-md" /></td>
                    <td className="px-[8px] py-[8px]"><Skeleton className="h-4 w-32" /></td>
                    <td className="px-[8px] py-[8px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Skeleton className="h-6 w-20 rounded-md" />
                        <Skeleton className="h-6 w-16 rounded-md" />
                        <Skeleton className="h-6 w-16 rounded-md" />
                        <Skeleton className="h-6 w-14 rounded-md" />
                      </div>
                    </td>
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

        <div className="space-y-[10px] px-[23px] pb-[18px] md:hidden">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="rounded-2xl border border-dashboard-line bg-white p-4">
              <div className="flex gap-3">
                <Skeleton className="h-12 w-12 rounded-md" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Skeleton className="h-6 w-20 rounded-md" />
                    <Skeleton className="h-6 w-16 rounded-md" />
                    <Skeleton className="h-6 w-14 rounded-md" />
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Skeleton className="h-8 w-14 rounded-md" />
                    <Skeleton className="h-8 w-16 rounded-md" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="h-[18px]" />
      </section>
    )
  }

  if (rows.length === 0) {
    return (
      <section className="rounded-2xl border border-dashboard-line bg-white">
        <div className="px-[23px] pt-[19px]">
          <h2 className="font-display text-[18px] font-bold leading-[27px] text-dashboard-ink">Daftar Fasilitas</h2>
          <p className="mt-[2px] text-sm font-normal leading-[16.5px] text-dashboard-muted">
            Kelola fasilitas yang tersedia pada properti.
          </p>
        </div>
        <div className="px-[23px] py-[32px] text-center text-sm text-dashboard-muted">
          Belum ada data fasilitas.
        </div>
      </section>
    )
  }

  return (
    <section className="rounded-2xl border border-dashboard-line bg-white">
      <div className="px-[23px] pt-[19px]">
        <h2 className="font-display text-[18px] font-bold leading-[27px] text-dashboard-ink">Daftar Fasilitas</h2>
        <p className="mt-[2px] text-sm font-normal leading-[16.5px] text-dashboard-muted">
          Kelola fasilitas yang tersedia pada properti.
        </p>
      </div>

      <div className="hidden px-[23px] py-[18px] md:block">
        <div className="overflow-x-auto w-full">
          <table className="w-full table-fixed border-separate border-spacing-0 text-sm leading-[16.5px]">
            <thead>
              <tr className="h-[34px] text-sm font-semibold leading-[16.5px] text-dashboard-muted">
                <th className="w-[7%] rounded-l-md bg-dashboard-soft px-[8px] py-[10px] text-left">No</th>
                <th className="w-[10%] bg-dashboard-soft px-[8px] py-[10px] text-left">Ikon</th>
                <th className="w-[23%] bg-dashboard-soft px-[8px] py-[10px] text-left">Nama Fasilitas</th>
                <th className="w-[42%] bg-dashboard-soft px-[8px] py-[10px] text-left">Jumlah Tipe Kamar</th>
                <th className="w-[18%] rounded-r-md bg-dashboard-soft px-[8px] py-[10px] text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="text-sm leading-[16.5px]">
              {rows.map((row, index) => {
                const Icon = getFacilityIcon(row.icon)
                return (
                  <tr key={row.id} className="border-b border-dashboard-line">
                    <td className="px-[8px] py-[10px] font-semibold text-dashboard-muted">
                      {startIndex + index + 1}
                    </td>
                    <td className="px-[8px] py-[10px]">
                      <span className="grid h-10 w-10 place-items-center rounded-md bg-dashboard-soft text-dashboard-deep">
                        <Icon className="h-5 w-5" />
                      </span>
                    </td>
                    <td className="px-[8px] py-[10px] font-semibold text-dashboard-ink">{row.name}</td>
                    <td className="px-[8px] py-[10px]">
                      <TipeKamarCell row={row} onManage={onManageRoomTypes} />
                    </td>
                    <td className="px-[8px] py-[10px]">
                      <div className="flex justify-center gap-2">
                        <button type="button" onClick={() => onEdit(row)} className="h-8 rounded-md bg-surface-field px-[12px] text-sm font-bold leading-[16.5px] text-ink transition hover:bg-brand-soft focus:outline-none focus:ring-2 focus:ring-brand/40">
                          Edit
                        </button>
                        <button type="button" onClick={() => onDelete(row)} className="h-8 rounded-md bg-danger px-[12px] text-sm font-bold leading-[16.5px] text-white transition hover:brightness-95 focus:outline-none focus:ring-2 focus:ring-brand/40">
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-[10px] px-[23px] pb-[18px] md:hidden">
        {rows.map((row, index) => {
          const Icon = getFacilityIcon(row.icon)
          return (
            <article key={row.id} className="rounded-2xl border border-dashboard-line bg-white p-4">
              <div className="flex gap-3">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-dashboard-soft text-dashboard-deep">
                  <Icon className="h-6 w-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold leading-[19.5px] text-dashboard-ink">
                      <span className="mr-1 text-dashboard-muted">{startIndex + index + 1}.</span>
                      {row.name}
                    </p>
                  </div>
                  <div className="mt-[6px]">
                    <TipeKamarCell row={row} onManage={onManageRoomTypes} />
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => onEdit(row)} className="h-8 rounded-md bg-surface-field px-[12px] text-sm font-bold leading-[16.5px] text-ink transition hover:bg-brand-soft focus:outline-none focus:ring-2 focus:ring-brand/40">
                      Edit
                    </button>
                    <button type="button" onClick={() => onDelete(row)} className="h-8 rounded-md bg-danger px-[12px] text-sm font-bold leading-[16.5px] text-white transition hover:brightness-95 focus:outline-none focus:ring-2 focus:ring-brand/40">
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      <div className="h-[18px]" />
    </section>
  )
}
