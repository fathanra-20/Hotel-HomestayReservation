import { BedIcon, CalendarIcon, FacilityIcon, LayersIcon, WalletIcon } from '../ui/Icons'

const ICONS = {
  layers: LayersIcon,
  bed: BedIcon,
  facility: FacilityIcon,
  calendar: CalendarIcon,
  wallet: WalletIcon,
}

export default function QuickAccessCard({ title, description, icon }) {
  const Icon = ICONS[icon] ?? LayersIcon

  // TODO: arahkan kartu ke halaman pengelolaan terkait setelah route tersedia.
  return (
    <button
      type="button"
      className="flex h-[96px] w-full min-w-0 flex-col items-center overflow-hidden rounded-[20px] border border-dashboard-line bg-white px-[8px] pt-[14px] text-center transition hover:border-dashboard-available focus:outline-none focus:ring-2 focus:ring-brand/20"
    >
      <Icon className="h-5 w-5 shrink-0 text-dashboard-deep" />
      <p className="mt-[7px] max-w-full text-[13px] font-bold leading-[19.5px] text-dashboard-ink">
        {title}
      </p>
      <p className="mt-[4px] max-w-full text-[10px] font-normal leading-[15px] text-dashboard-muted">
        {description}
      </p>
    </button>
  )
}
