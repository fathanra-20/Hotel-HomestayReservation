import { PAYMENT_METHOD_VALUES } from '../constants/paymentMethod'
import { PAYMENT_STATUS_VALUES } from '../constants/paymentStatus'
import { listReservasi } from './reservasiService'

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
}

function normalizeValue(value, aliases, allowed, fallback) {
  const key = String(value ?? '').trim().toLowerCase()
  const normalized = aliases[key] ?? key
  return allowed.includes(normalized) ? normalized : fallback
}

function toPembayaran(reservation) {
  const payment = reservation.payment ?? {}
  const nominal = Number(reservation.total_price) || 0
  const method = normalizeValue(payment.method, METHOD_ALIASES, PAYMENT_METHOD_VALUES, 'transfer')
  const normalizedStatus = normalizeValue(payment.status, STATUS_ALIASES, PAYMENT_STATUS_VALUES, 'paid')
  const status = method === 'tunai' ? normalizedStatus : 'paid'

  return {
    id: `PAY-${reservation.id}`,
    reservation_id: reservation.id,
    booking_code: reservation.booking_code,
    user_name: reservation.user_name,
    method,
    amount: status === 'paid' ? Number(payment.amount) || nominal : nominal,
    status,
    paid_at: status === 'paid' ? payment.paid_at ?? null : null,
    created_at: reservation.created_at,
  }
}

export function listPembayaran() {
  return listReservasi()
    .map(toPembayaran)
    .sort((a, b) => {
      const byCreatedAt = new Date(b.created_at) - new Date(a.created_at)
      return byCreatedAt || String(b.id).localeCompare(String(a.id))
    })
}
