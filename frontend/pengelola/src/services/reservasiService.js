import { apiRequest, toNumericId } from './apiClient'

let reservasiCache = []
const logsCache = new Map()

function mapItem(item = {}) {
  const id = item.id ?? (item.reservation_id != null ? `RSV-${item.reservation_id}` : '')
  const mapped = {
    ...item,
    id,
    reservation_id: item.reservation_id,
    payment_deadline: item.payment_deadline ?? null,
    status_logs: Array.isArray(item.status_logs) ? item.status_logs : [],
  }
  logsCache.set(id, mapped.status_logs)
  return mapped
}

export async function refreshReservasi(params = {}) {
  const searchParams = new URLSearchParams()
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'all') {
      searchParams.set(key, value)
    }
  })
  const query = searchParams.toString()
  const response = await apiRequest(`/reservations${query ? `?${query}` : ''}`)
  reservasiCache = (response?.data ?? []).map(mapItem)
  return reservasiCache
}

export function listReservasi() {
  return reservasiCache
}

export function getReservationStatusLogs(reservationId) {
  return logsCache.get(reservationId) ?? []
}

export function getStatusActions(item) {
  if (!item) return []
  const paid = item.payment?.status === 'paid'

  if (item.status === 'pending') {
    return [{ next: 'cancelled', label: 'Batalkan', tone: 'danger' }]
  }

  if (item.status === 'confirmed') {
    return [
      {
        next: 'checked_in',
        label: 'Check-in',
        tone: 'primary',
        disabled: !paid,
        disabledReason: 'Belum dibayar',
      },
      { next: 'cancelled', label: 'Batalkan', tone: 'danger' },
    ]
  }

  if (item.status === 'checked_in') {
    return [{ next: 'completed', label: 'Check-out (Selesai)', tone: 'primary' }]
  }

  return []
}

export async function recordCashPayment(reservationId) {
  const response = await apiRequest(`/reservations/${toNumericId(reservationId)}/pay`, {
    method: 'POST',
    body: { method: 'tunai' },
  })
  await refreshReservasi()
  return mapItem(response?.data?.reservation ?? response?.data)
}

export async function updateReservasiStatus(id, nextStatus) {
  const response = await apiRequest(`/reservations/${toNumericId(id)}/status`, {
    method: 'PATCH',
    body: { status: nextStatus },
  })
  await refreshReservasi()
  return mapItem(response?.data)
}
