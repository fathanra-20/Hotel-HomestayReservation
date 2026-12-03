import { RESERVATION_STATUS } from '../../constants/reservationStatus'

const LEGEND_STATUSES = ['confirmed', 'checked_in']

const SWATCH = 'h-4 w-4 shrink-0 rounded-[4px] border-2 shadow-none'

const LEGEND_SWATCH_CLASS = {
  confirmed: 'border-brand/70 bg-dashboard-soft',
  checked_in: 'border-status-confirmed-text bg-status-confirmed-bg',
}

export default function AvailabilityLegend() {
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs text-dashboard-muted">
      {LEGEND_STATUSES.map((status) => {
        const option = RESERVATION_STATUS[status]
        return (
          <span key={status} className="inline-flex items-center gap-2">
            <span className={`${SWATCH} ${LEGEND_SWATCH_CLASS[status]}`} />
            {option.calendarLabel ?? option.label}
          </span>
        )
      })}
      <span className="inline-flex items-center gap-2">
        <span className={`${SWATCH} border-slate-500 bg-slate-300`} />
        Maintenance
      </span>
      <span className="inline-flex items-center gap-2">
        <span className={`${SWATCH} border-slate-300 bg-white`} />
        Kosong
      </span>
    </div>
  )
}
