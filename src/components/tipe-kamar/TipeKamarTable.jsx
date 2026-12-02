import Badge from '../ui/Badge'

const money = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

export default function TipeKamarTable({ rows, onEdit, onDelete, onDetail }) {
  return (
    <section className="rounded-[24px] border border-dashboard-line bg-white">
      <div className="px-[23px] pt-[19px]">
        <h2 className="text-[18px] font-bold leading-[27px] text-dashboard-ink">Daftar Tipe Kamar</h2>
        <p className="mt-[2px] text-sm font-normal leading-[16.5px] text-dashboard-muted">
          Kelola tipe kamar, jumlah kamar, tarif, dan fasilitas.
        </p>
      </div>

      <div className="mx-[15px] mt-[18px] overflow-x-auto">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-[minmax(120px,1.1fr)_minmax(90px,0.8fr)_minmax(120px,1fr)_minmax(180px,2fr)_minmax(130px,1fr)] items-center gap-3 rounded-[10px] bg-dashboard-soft px-[8px] py-[10px] text-sm font-semibold leading-[16.5px] text-dashboard-muted">
            <span>Tipe Kamar</span>
            <span>Jumlah Kamar</span>
            <span>Harga Permalam</span>
            <span>Fasilitas</span>
            <span className="text-center">Aksi</span>
          </div>

          <div className="mt-[8px]">
            {rows.length === 0 ? (
              <div className="rounded-[10px] bg-dashboard-soft px-[8px] py-[16px] text-sm text-dashboard-muted">
                Belum Ada Data Tipe Kamar.
              </div>
            ) : (
              rows.map((row, index) => (
                <div key={row.id} className="grid grid-cols-[minmax(120px,1.1fr)_minmax(90px,0.8fr)_minmax(120px,1fr)_minmax(180px,2fr)_minmax(130px,1fr)] items-center gap-3 px-[8px] py-[12px] text-sm leading-[16.5px] text-dashboard-ink">
                  <button
                    type="button"
                    onClick={() => onDetail(row)}
                    className="w-fit text-left font-semibold text-dashboard-deep transition hover:underline"
                  >
                    {row.tipeKamar}
                  </button>
                  <span>{row.jumlahKamar} Kamar</span>
                  <span>{money.format(row.hargaPermalam)}</span>
                  <span className="flex flex-wrap gap-1">
                    {row.fasilitas.length > 0 ? (
                      row.fasilitas.map((item) => (
                        <Badge key={item} className="bg-dashboard-soft text-dashboard-deep text-sm leading-[21px]">
                          {item}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-dashboard-muted">-</span>
                    )}
                  </span>
                  <span className="flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(row)}
                      className="h-8 rounded-full bg-dashboard-soft px-[12px] text-sm font-bold leading-[16.5px] text-dashboard-deep transition hover:bg-dashboard-line"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(row)}
                      className="h-8 rounded-full bg-[#FEF2F2] px-[12px] text-sm font-bold leading-[16.5px] text-[#B91C1C] transition hover:bg-[#FEE2E2]"
                    >
                      Hapus
                    </button>
                  </span>
                  {index < rows.length - 1 && (
                    <span className="col-span-5 -mb-[12px] h-px bg-dashboard-line" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  )
}