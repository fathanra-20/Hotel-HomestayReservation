import FilterSelect from '../ui/FilterSelect'

const CONTROL =
  'h-10 w-full min-w-0 rounded-md border border-dashboard-line bg-surface-field px-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/40'
const LABEL = 'mb-1.5 block text-xs font-semibold text-dashboard-muted'
const NAV_BUTTON =
  'inline-flex h-10 items-center gap-1.5 rounded-none border-r border-dashboard-line px-3 text-sm font-medium text-ink transition hover:bg-brand-soft last:border-r-0 focus:outline-none focus:ring-2 focus:ring-brand/40'

function ChevronLeft() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m15 18-6-6 6-6" />
    </svg>
  )
}

function ChevronRight() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9 18 6-6-6-6" />
    </svg>
  )
}

export default function AvailabilityFilterBar({
  roomTypes,
  roomTypeId,
  startDate,
  onRoomTypeChange,
  onStartDateChange,
  onPrevious,
  onToday,
  onNext,
}) {
  return (
    <section className="rounded-2xl border border-dashboard-line bg-white p-5">
      <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] items-end gap-3">
        <div className="min-w-0">
          <label htmlFor="availability-room-type" className={LABEL}>
            Tipe Kamar
          </label>
          <div className="relative">
            <FilterSelect
              id="availability-room-type"
              value={roomTypeId}
              onChange={onRoomTypeChange}
              ariaLabel="Filter tipe kamar"
              options={[
                { value: 'all', label: 'Semua' },
                ...roomTypes.map((type) => ({
                  value: type.id,
                  label: type.name ?? type.room_type_name,
                })),
              ]}
            />
          </div>
        </div>

        <div className="min-w-0">
          <label htmlFor="availability-start-date" className={LABEL}>
            Mulai dari
          </label>
          <input
            id="availability-start-date"
            type="date"
            value={startDate}
            onChange={(event) => onStartDateChange(event.target.value)}
            className={`${CONTROL} text-center`}
          />
        </div>

        <div className="inline-flex h-10 items-center overflow-hidden rounded-md border border-dashboard-line bg-white">
          <button type="button" onClick={onPrevious} className={NAV_BUTTON}>
            <ChevronLeft />
            Sebelumnya
          </button>
          <button type="button" onClick={onToday} className={NAV_BUTTON}>
            Hari ini
          </button>
          <button type="button" onClick={onNext} className={NAV_BUTTON}>
            Berikutnya
            <ChevronRight />
          </button>
        </div>
      </div>
    </section>
  )
}
