import ArrowLinkButton from '../ui/ArrowLinkButton'
import StatusBadge from './StatusBadge'

const GRID = 'grid grid-cols-[minmax(96px,1.1fr)_minmax(120px,1.3fr)_minmax(84px,.9fr)_minmax(104px,1fr)_minmax(132px,1.2fr)] items-center pl-[8px]'

export default function ReservationTable({ rows }) {
  return (
    <section className="relative rounded-[24px] border border-dashboard-line bg-white">
      <div className="px-[23px] pt-[19px]">
        <h3 className="text-[18px] font-bold leading-[27px] text-dashboard-ink">
          Reservasi terbaru
        </h3>
        <p className="mt-[2px] text-[11px] font-normal leading-[16.5px] text-dashboard-muted">
          Pemesanan masuk hari ini
        </p>
      </div>

      <ArrowLinkButton
        tone="soft"
        className="absolute right-[22px] top-[22px] h-8 w-fit px-[14px] text-[11px] leading-[16.5px]"
      >
        Lihat semua
      </ArrowLinkButton>

      <div className="mx-[15px] mt-[18px]">
        <div className="overflow-x-auto">
          <div className="min-w-[640px]">
            <div className={`${GRID} h-[34px] rounded-[10px] bg-dashboard-soft text-[10px] font-semibold leading-[15px] text-dashboard-muted`}>
              <span>ID Reservasi</span>
              <span>Pelanggan</span>
              <span>Kamar</span>
              <span>Check-in</span>
              <span>Status reservasi</span>
            </div>

            <div className="mt-[8px]">
              {rows.map((row, index) => (
                <div key={row.id} className={`${GRID} relative h-[49px]`}>
                  <span className="whitespace-nowrap text-[10px] font-semibold leading-[15px] text-dashboard-deep">
                    {row.id}
                  </span>
                  <span className="whitespace-nowrap text-[11px] font-semibold leading-[16.5px] text-dashboard-ink">
                    {row.customer}
                  </span>
                  <span className="whitespace-nowrap text-[10px] font-normal leading-[15px] text-dashboard-muted">
                    {row.room}
                  </span>
                  <span className="whitespace-nowrap text-[10px] font-normal leading-[15px] text-dashboard-muted">
                    {row.checkIn}
                  </span>
                  <span>
                    <StatusBadge status={row.status} />
                  </span>
                  {index < rows.length - 1 && (
                    <span className="absolute bottom-0 left-[8px] right-[8px] h-px bg-dashboard-line" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-[10px] mb-[18px] pl-[8px] text-[10px] font-normal leading-[15px] text-dashboard-muted">
          Menampilkan {rows.length} dari 12 reservasi hari ini
        </p>
      </div>
    </section>
  )
}
