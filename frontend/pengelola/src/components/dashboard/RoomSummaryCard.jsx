import ArrowLinkButton from '../ui/ArrowLinkButton'

const TONES = {
  brand: 'bg-brand',
  available: 'bg-emerald-500',
  warning: 'bg-warning',
}

export default function RoomSummaryCard({ summary, to }) {
  const total = summary.segments.reduce((sum, segment) => sum + parseInt(segment.count, 10), 0)

  return (
    <section className="relative rounded-2xl border border-dashboard-line bg-white">
      <div className="px-6 pt-6">
        <h3 className="font-display text-[18px] font-bold leading-[27px] text-dashboard-ink">
          Ringkasan Kamar
        </h3>
        <p className="mt-[2px] text-sm font-normal leading-[21px] text-dashboard-muted">
          Kondisi kamar hari ini
        </p>
      </div>

      <ArrowLinkButton
        to={to}
        tone="soft"
        className="absolute right-6 top-6 h-9 w-fit px-[14px] text-sm leading-[21px]"
      >
        Lihat Ketersediaan
      </ArrowLinkButton>

      <div className="px-6 pb-6">
        <div className="mt-5 flex items-center justify-between gap-4">
          <div className="flex items-start">
            <p className="text-[34px] font-bold leading-[51px] text-dashboard-deep">
              {summary.occupancy}
            </p>
            <div className="ml-[19px] pt-[8px]">
              <p className="text-sm font-semibold leading-[21px] text-dashboard-ink">
                Tingkat Hunian
              </p>
              <p className="text-sm font-normal leading-[21px] text-dashboard-muted">
                {summary.caption}
              </p>
            </div>
          </div>
          <p className="text-sm font-semibold leading-[21px] text-dashboard-ink">
            Total: {total} Kamar
          </p>
        </div>

        <div className="mt-4 flex h-[10px] w-full gap-[3px] rounded-md bg-dashboard-soft">
          {summary.segments.map((segment) => {
            const count = parseInt(segment.count, 10)
            return (
              <span
                key={segment.id}
                title={segment.count}
                className={`h-[10px] min-w-0 rounded-md ${TONES[segment.tone] ?? TONES.brand} cursor-pointer`}
                style={{ flex: `${segment.flex ?? 1} 1 0%` }}
              />
            )
          })}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {summary.segments.map((segment) => {
            const count = parseInt(segment.count, 10)
            return (
              <div key={segment.id} className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-sm ${TONES[segment.tone] ?? TONES.brand}`} />
                  <span className="text-sm font-normal leading-[21px] text-dashboard-muted">
                    {segment.label}
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-base font-semibold leading-[24px] text-dashboard-ink">
                    {segment.count}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}