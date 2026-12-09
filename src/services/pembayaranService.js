import { PAYMENT_METHOD_VALUES } from '../constants/paymentMethod'
import { PAYMENT_STATUS_VALUES } from '../constants/paymentStatus'
import { listReservations } from './reservasiService'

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

function buildPaymentCode(reservationId, createdAt) {
  const date = createdAt ? new Date(createdAt) : new Date()
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const suffix = String(reservationId ?? '').replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase() || '0000'
  return `PAY-${y}${m}${d}-${suffix}`
}

function toPembayaran(reservation) {
  const payment = reservation.payment
  if (!payment) return null
  const nominal = Number(reservation.total_price) || 0
  const method = normalizeValue(payment.method, METHOD_ALIASES, PAYMENT_METHOD_VALUES, 'transfer')
  const normalizedStatus = normalizeValue(payment.status, STATUS_ALIASES, PAYMENT_STATUS_VALUES, 'paid')
  let status = method === 'tunai' ? normalizedStatus : 'paid'
  if (reservation.status === 'cancelled' && payment.status === 'paid') {
    status = 'refunded'
  }
  const amount = status === 'paid' || status === 'refunded' ? Number(payment.amount) || nominal : nominal

  // FE ERD-ready PAYMENTS shape (derived from reservation until backend split table exists).
  return {
    id: `PAY-${reservation.id}`,
    reservation_id: reservation.id,
    payment_code: payment.payment_code ?? buildPaymentCode(reservation.id, reservation.created_at),
    booking_code: reservation.booking_code,
    user_name: reservation.user_name,
    method,
    amount,
    status,
    paid_at: status === 'paid' ? payment.paid_at ?? null : null,
    created_at: reservation.created_at,
  }
}

export function listPayments() {
  return listReservations()
    .map(toPembayaran)
    .filter(Boolean)
    .sort((a, b) => {
      const byCreatedAt = new Date(b.created_at) - new Date(a.created_at)
      return byCreatedAt || String(b.id).localeCompare(String(a.id))
    })
}
