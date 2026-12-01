import ArrowLinkButton from '../ui/ArrowLinkButton'

const TONES = {
  brand: 'bg-brand',
  available: 'bg-dashboard-available',
  warning: 'bg-warning',
}

export default function RoomSummaryCard({ summary }) {
  return (
    <section className="rounded-[24px] border border-dashboard-line bg-white">
      <div className="px-[23px] pt-[19px]">
        <h3 className="text-[18px] font-bold leading-[27px] text-dashboard-ink">
          Ringkasan kamar
        </h3>
        <p className="mt-[2px] text-[11px] font-normal leading-[16.5px] text-dashboard-muted">
          Kondisi kamar hari ini
        </p>
      </div>

      <div className="px-[23px]">
        <div className="mt-[19px] flex items-start">
          <p className="text-[34px] font-bold leading-[51px] text-dashboard-deep">
            {summary.occupancy}
          </p>
          <div className="ml-[19px] pt-[8px]">
            <p className="text-[12px] font-semibold leading-[18px] text-dashboard-ink">
              Tingkat hunian
            </p>
            <p className="text-[11px] font-normal leading-[16.5px] text-dashboard-muted">
              {summary.caption}
            </p>
          </div>
        </div>

        <div className="mt-[15px] flex h-[10px] w-full gap-[3px] rounded-full bg-dashboard-soft">
          {summary.segments.map((segment) => (
            <span
              key={segment.id}
              className={`h-[10px] min-w-0 rounded-full ${TONES[segment.tone] ?? TONES.brand}`}
              style={{ flex: `${segment.flex ?? 1} 1 0%` }}
            />
          ))}
        </div>

        <div className="mt-[22px] space-y-[15px]">
          {summary.segments.map((segment) => (
            <div key={segment.id} className="flex items-center justify-between">
              <div className="flex items-center gap-[4px]">
                <span className={`h-2 w-2 rounded-[3px] ${TONES[segment.tone] ?? TONES.brand}`} />
                <span className="text-[12px] font-normal leading-[18px] text-dashboard-muted">
                  {segment.label}
                </span>
              </div>
              <span className="text-[12px] font-semibold leading-[18px] text-dashboard-ink">
                {segment.count}
              </span>
            </div>
          ))}
        </div>

        <ArrowLinkButton tone="soft" className="mt-[29px] mb-[24px] h-10 w-fit px-[14px] text-[12px]">
          Lihat ketersediaan
        </ArrowLinkButton>
      </div>
    </section>
  )
}
