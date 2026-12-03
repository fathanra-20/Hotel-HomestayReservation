import { RESERVATION_STATUS } from '../../constants/reservationStatus'

export default function ReservasiStatusBadge({ status }) {
  const option = RESERVATION_STATUS[status]
  const tone = option?.badgeClass ?? RESERVATION_STATUS.completed.badgeClass
  const label = option?.label ?? status

  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>
      {label}
    </span>
  )
}
