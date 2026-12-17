export const PAYMENT_STATUS_OPTIONS = [
  {
    value: 'paid',
    label: 'Lunas',
    badgeClass: 'bg-status-confirmed-bg text-status-confirmed-text',
  },
  {
    value: 'pending',
    label: 'Menunggu',
    badgeClass: 'bg-status-pending-bg text-status-pending-text',
  },
  {
    value: 'failed',
    label: 'Gagal',
    badgeClass: 'bg-status-cancelled-bg text-status-cancelled-text',
  },
  {
    value: 'cancelled',
    label: 'Dibatalkan',
    badgeClass: 'bg-status-cancelled-bg text-status-cancelled-text',
  },
  {
    value: 'expired',
    label: 'Kedaluwarsa',
    badgeClass: 'bg-status-cancelled-bg text-status-cancelled-text',
  },
  {
    value: 'refunded',
    label: 'Dikembalikan',
    badgeClass: 'bg-status-cancelled-bg text-status-cancelled-text',
  },
]

export const PAYMENT_STATUS = PAYMENT_STATUS_OPTIONS.reduce((map, option) => {
  map[option.value] = option
  return map
}, {})

export const PAYMENT_STATUS_VALUES = PAYMENT_STATUS_OPTIONS.map((option) => option.value)
