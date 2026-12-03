export const RESERVATION_STATUS_OPTIONS = [
  {
    value: 'pending',
    label: 'Menunggu',
    badgeClass: 'bg-status-pending-bg text-status-pending-text',
    calendarLabel: 'Pending',
    calendarClass: 'bg-warning/15 text-status-pending-text',
  },
  {
    value: 'confirmed',
    label: 'Dikonfirmasi',
    badgeClass: 'bg-status-checkin-bg text-status-checkin-text',
    calendarLabel: 'Confirmed',
    calendarClass: 'bg-dashboard-soft text-brand',
  },
  {
    value: 'checked_in',
    label: 'Check-in',
    badgeClass: 'bg-status-confirmed-bg text-status-confirmed-text',
    calendarLabel: 'Checked-in',
    calendarClass: 'bg-status-confirmed-bg text-status-confirmed-text',
  },
  {
    value: 'completed',
    label: 'Selesai',
    badgeClass: 'bg-slate-100 text-slate-600',
  },
  {
    value: 'cancelled',
    label: 'Dibatalkan',
    badgeClass: 'bg-status-cancelled-bg text-status-cancelled-text',
  },
]

export const RESERVATION_STATUS = RESERVATION_STATUS_OPTIONS.reduce((map, option) => {
  map[option.value] = option
  return map
}, {})

export const RESERVATION_STATUS_LABELS = RESERVATION_STATUS_OPTIONS.reduce((labels, option) => {
  labels[option.value] = option.label
  return labels
}, {})

export const RESERVATION_STATUS_VALUES = RESERVATION_STATUS_OPTIONS.map((option) => option.value)
