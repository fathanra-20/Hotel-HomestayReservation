export const PAYMENT_METHOD_OPTIONS = [
  { value: 'qris', label: 'QRIS' },
  { value: 'transfer', label: 'Transfer Bank' },
  { value: 'ewallet', label: 'E-Wallet' },
  { value: 'kartu', label: 'Kartu' },
  { value: 'tunai', label: 'Tunai' },
]

export const PAYMENT_METHOD = PAYMENT_METHOD_OPTIONS.reduce((map, option) => {
  map[option.value] = option
  return map
}, {})

export const PAYMENT_METHOD_LABELS = PAYMENT_METHOD_OPTIONS.reduce((map, option) => {
  map[option.value] = option.label
  return map
}, {})

export const PAYMENT_METHOD_VALUES = PAYMENT_METHOD_OPTIONS.map((option) => option.value)
