import Badge from '../ui/Badge'

const LABELS = {
  confirmed: 'Dikonfirmasi',
  pending: 'Menunggu bayar',
  checkin: 'Check-in',
  cancelled: 'Dibatalkan',
}

const TONES = {
  confirmed: 'bg-status-confirmed-bg text-status-confirmed-text',
  pending: 'bg-status-pending-bg text-status-pending-text',
  checkin: 'bg-status-checkin-bg text-status-checkin-text',
  cancelled: 'bg-status-cancelled-bg text-status-cancelled-text',
}

export default function StatusBadge({ status }) {
  return (
    <Badge className={`${TONES[status] ?? TONES.pending} h-8 px-[12px] text-sm leading-[21px]`}>
      {LABELS[status] ?? status}
    </Badge>
  )
}