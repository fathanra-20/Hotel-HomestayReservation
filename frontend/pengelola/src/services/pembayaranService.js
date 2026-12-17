import { apiRequest } from './apiClient'

const METHOD_ALIASES = {
  'transfer bank': 'transfer',
  'virtual account': 'transfer',
  transfer: 'transfer',
  'e-wallet': 'ewallet',
  ewallet: 'ewallet',
  qris: 'qris',
  kartu: 'kartu',
  'kartu kredit': 'kartu',
  tunai: 'tunai',
}

const STATUS_ALIASES = {
  paid: 'paid',
  lunas: 'paid',
  pending: 'pending',
  menunggu: 'pending',
  refunded: 'refunded',
  failed: 'failed',
  cancelled: 'cancelled',
  expired: 'expired',
}

function normalizeMethod(value) {
  const key = String(value ?? '').trim().toLowerCase()
  return METHOD_ALIASES[key] ?? 'transfer'
}

function normalizeStatus(value) {
  const key = String(value ?? '').trim().toLowerCase()
  return STATUS_ALIASES[key] ?? 'pending'
}

export async function listPembayaran() {
  const response = await apiRequest('/payments')
  return (response?.data ?? [])
    .map((item) => {
      const status = normalizeStatus(item.status)
      return {
        id: item.id ?? `PAY-${item.reservation_id}`,
        reservation_id: item.reservation_id,
        payment_code: item.payment_code ?? '',
        booking_code: item.booking_code ?? '',
        user_name: item.user_name ?? '',
        method: normalizeMethod(item.method),
        amount: Number(item.amount ?? 0),
        status,
        paid_at: status === 'paid' ? item.paid_at ?? null : null,
        created_at: item.created_at ?? null,
      }
    })
    .sort((a, b) => {
      const byCreatedAt = new Date(b.created_at ?? 0) - new Date(a.created_at ?? 0)
      return byCreatedAt || String(b.id).localeCompare(String(a.id))
    })
}
