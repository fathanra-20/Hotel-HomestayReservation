import { PAYMENT_METHOD_VALUES } from '../constants/paymentMethod'
import { storage } from './storage'
import { syncKamarReservationState } from './kamarService'

const STORAGE_KEY = 'reservasi'

const SEED_DATA = [
  {
    id: 'RSV-010',
    booking_code: 'RH-261201-012',
    user_id: null,
    user_name: 'Nadia Putri',
    user_email: 'nadia.putri@example.com',
    user_phone: '0812-1111-2201',
    room_id: null,
    room_number: '203',
    room_type_name: 'Deluxe',
    room_image: '',
    check_in: '2026-12-02',
    check_out: '2026-12-05',
    total_nights: 3,
    guest_count: 2,
    price_per_night: 750000,
    total_price: 2250000,
    status: 'pending',
    payment_deadline: null,
    created_at: '2026-12-01T09:15:00.000Z',
    updated_at: '2026-12-01T09:15:00.000Z',
    payment: { method: 'tunai', status: 'pending', amount: 2250000, paid_at: null },
  },
  {
    id: 'RSV-009',
    booking_code: 'RH-261201-011',
    user_id: null,
    user_name: 'Rizky Pratama',
    user_email: 'rizky.pratama@example.com',
    user_phone: '0813-2222-3302',
    room_id: null,
    room_number: '105',
    room_type_name: 'Superior',
    room_image: '',
    check_in: '2026-12-03',
    check_out: '2026-12-04',
    total_nights: 1,
    guest_count: 1,
    price_per_night: 550000,
    total_price: 550000,
    status: 'confirmed',
    payment_deadline: null,
    created_at: '2026-12-01T08:40:00.000Z',
    updated_at: '2026-12-01T08:42:00.000Z',
    payment: { method: 'transfer', status: 'paid', amount: 550000, paid_at: '2026-12-01T08:42:00.000Z' },
  },
  {
    id: 'RSV-008',
    booking_code: 'RH-261201-010',
    user_id: null,
    user_name: 'Ayu Lestari',
    user_email: 'ayu.lestari@example.com',
    user_phone: '0815-3333-4403',
    room_id: null,
    room_number: '102',
    room_type_name: 'Deluxe',
    room_image: '',
    check_in: '2026-12-05',
    check_out: '2026-12-07',
    total_nights: 2,
    guest_count: 2,
    price_per_night: 750000,
    total_price: 1500000,
    status: 'pending',
    payment_deadline: null,
    created_at: '2026-12-01T07:55:00.000Z',
    updated_at: '2026-12-01T07:55:00.000Z',
    payment: { method: 'tunai', status: 'pending', amount: 1500000, paid_at: null },
  },
  {
    id: 'RSV-007',
    booking_code: 'RH-261130-009',
    user_id: null,
    user_name: 'Bima Saputra',
    user_email: 'bima.saputra@example.com',
    user_phone: '0817-4444-5504',
    room_id: null,
    room_number: '301',
    room_type_name: 'Suite',
    room_image: '',
    check_in: '2026-12-04',
    check_out: '2026-12-06',
    total_nights: 2,
    guest_count: 3,
    price_per_night: 1200000,
    total_price: 2400000,
    status: 'confirmed',
    payment_deadline: null,
    created_at: '2026-11-30T16:20:00.000Z',
    updated_at: '2026-11-30T16:25:00.000Z',
    payment: { method: 'transfer', status: 'paid', amount: 2400000, paid_at: '2026-11-30T16:25:00.000Z' },
  },
  {
    id: 'RSV-006',
    booking_code: 'RH-261130-008',
    user_id: null,
    user_name: 'Salsabila Rahma',
    user_email: 'salsabila.rahma@example.com',
    user_phone: '0818-5555-6605',
    room_id: null,
    room_number: '106',
    room_type_name: 'Superior',
    room_image: '',
    check_in: '2026-12-01',
    check_out: '2026-12-04',
    total_nights: 3,
    guest_count: 2,
    price_per_night: 550000,
    total_price: 1650000,
    status: 'checked_in',
    payment_deadline: null,
    created_at: '2026-11-30T11:05:00.000Z',
    updated_at: '2026-11-30T11:12:00.000Z',
    payment: { method: 'kartu', status: 'paid', amount: 1650000, paid_at: '2026-11-30T11:12:00.000Z' },
  },
  {
    id: 'RSV-005',
    booking_code: 'RH-261129-007',
    user_id: null,
    user_name: 'Dimas Anggara',
    user_email: 'dimas.anggara@example.com',
    user_phone: '0819-6666-7706',
    room_id: null,
    room_number: '101',
    room_type_name: 'Deluxe',
    room_image: '',
    check_in: '2026-11-30',
    check_out: '2026-12-02',
    total_nights: 2,
    guest_count: 1,
    price_per_night: 750000,
    total_price: 1500000,
    status: 'checked_in',
    payment_deadline: null,
    created_at: '2026-11-29T14:30:00.000Z',
    updated_at: '2026-11-29T14:35:00.000Z',
    payment: { method: 'ewallet', status: 'paid', amount: 1500000, paid_at: '2026-11-29T14:35:00.000Z' },
  },
  {
    id: 'RSV-004',
    booking_code: 'RH-261128-006',
    user_id: null,
    user_name: 'Kirana Maharani',
    user_email: 'kirana.maharani@example.com',
    user_phone: '0821-7777-8807',
    room_id: null,
    room_number: '107',
    room_type_name: 'Regular',
    room_image: '',
    check_in: '2026-11-20',
    check_out: '2026-11-21',
    total_nights: 1,
    guest_count: 1,
    price_per_night: 400000,
    total_price: 400000,
    status: 'completed',
    payment_deadline: null,
    created_at: '2026-11-28T10:10:00.000Z',
    updated_at: '2026-11-28T10:15:00.000Z',
    payment: { method: 'qris', status: 'paid', amount: 400000, paid_at: '2026-11-28T10:15:00.000Z' },
  },
  {
    id: 'RSV-003',
    booking_code: 'RH-261127-005',
    user_id: null,
    user_name: 'Fajar Nugroho',
    user_email: 'fajar.nugroho@example.com',
    user_phone: '0822-8888-9908',
    room_id: null,
    room_number: '201',
    room_type_name: 'Suite',
    room_image: '',
    check_in: '2026-11-15',
    check_out: '2026-11-17',
    total_nights: 2,
    guest_count: 4,
    price_per_night: 1200000,
    total_price: 2400000,
    status: 'completed',
    payment_deadline: null,
    created_at: '2026-11-27T13:45:00.000Z',
    updated_at: '2026-11-27T13:50:00.000Z',
    payment: { method: 'transfer', status: 'paid', amount: 2400000, paid_at: '2026-11-27T13:50:00.000Z' },
  },
  {
    id: 'RSV-002',
    booking_code: 'RH-261126-004',
    user_id: null,
    user_name: 'Melati Kusuma',
    user_email: 'melati.kusuma@example.com',
    user_phone: '0823-9999-0009',
    room_id: null,
    room_number: '203',
    room_type_name: 'Deluxe',
    room_image: '',
    check_in: '2026-12-10',
    check_out: '2026-12-11',
    total_nights: 1,
    guest_count: 2,
    price_per_night: 750000,
    total_price: 750000,
    status: 'cancelled',
    payment_deadline: null,
    created_at: '2026-11-26T09:00:00.000Z',
    updated_at: '2026-11-26T09:05:00.000Z',
    payment: { method: 'transfer', status: 'paid', amount: 750000, paid_at: '2026-11-26T09:05:00.000Z' },
  },
  {
    id: 'RSV-001',
    booking_code: 'RH-261125-003',
    user_id: null,
    user_name: 'Yoga Pratama',
    user_email: 'yoga.pratama@example.com',
    user_phone: '0824-1010-1110',
    room_id: null,
    room_number: '105',
    room_type_name: 'Superior',
    room_image: '',
    check_in: '2026-11-28',
    check_out: '2026-11-30',
    total_nights: 2,
    guest_count: 2,
    price_per_night: 550000,
    total_price: 1100000,
    status: 'cancelled',
    payment_deadline: null,
    created_at: '2026-11-25T18:20:00.000Z',
    updated_at: '2026-11-25T18:25:00.000Z',
    payment: { method: 'kartu', status: 'paid', amount: 1100000, paid_at: '2026-11-25T18:25:00.000Z' },
  },
]

const TRANSITIONS = {
  pending: ['cancelled'],
  confirmed: ['checked_in', 'cancelled'],
  checked_in: ['completed'],
  completed: [],
  cancelled: [],
}

function normalizeLog(log, fallbackReservationId, fallbackStatus, fallbackAt, index = 0) {
  if (!log || typeof log !== 'object') return null
  const changedAt = log.changed_at ?? fallbackAt ?? null
  const newStatus = log.new_status ?? fallbackStatus ?? null
  return {
    id: log.id ?? `RSL-${fallbackReservationId ?? 'NA'}-${index + 1}`,
    reservation_id: log.reservation_id ?? fallbackReservationId ?? null,
    old_status: log.old_status ?? null,
    new_status: newStatus,
    changed_by: typeof log.changed_by === 'string' && log.changed_by ? log.changed_by : 'Sistem',
    changed_at: changedAt,
    note: typeof log.note === 'string' ? log.note : '',
  }
}

function roomLookup() {
  const rooms = storage.get('kamar')
  const list = Array.isArray(rooms) ? rooms : []
  const byId = new Map()
  const byNumber = new Map()
  list.forEach((room) => {
    if (room?.id) byId.set(room.id, room)
    if (room?.nomorKamar != null) byNumber.set(String(room.nomorKamar), room)
  })
  return { byId, byNumber }
}

function normalizeItem(item, lookup = roomLookup()) {
  const fallbackAt = item.updated_at ?? item.created_at ?? null
  const rawLogs = Array.isArray(item.status_logs) ? item.status_logs : []
  const logs = rawLogs
    .map((log, index) => normalizeLog(log, item.id, item.status, fallbackAt, index))
    .filter(Boolean)
  const statusLogs = logs.length > 0
    ? logs
    : item.status
      ? [normalizeLog({
          old_status: null,
          new_status: item.status,
          changed_by: 'Sistem',
          changed_at: item.created_at ?? fallbackAt,
          note: 'Reservasi dibuat',
        }, item.id, item.status, fallbackAt, 0)].filter(Boolean)
      : []

  const room =
    (item.room_id ? lookup.byId.get(item.room_id) : null) ??
    (item.room_number != null ? lookup.byNumber.get(String(item.room_number)) : null) ??
    null

  return {
    ...item,
    user_id: item.user_id ?? null,
    room_id: room?.id ?? item.room_id ?? null,
    room_type_id: room?.room_type_id ?? item.room_type_id ?? null,
    room_number: room?.nomorKamar ?? String(item.room_number ?? ''),
    room_type_name: room?.tipeKamar ?? item.room_type_name ?? '',
    payment_deadline: item.payment_deadline ?? null,
    updated_at: item.updated_at ?? item.created_at ?? null,
    status_logs: statusLogs,
  }
}

export function getReservationStatusLogs(reservationId) {
  const item = readData().find((entry) => entry.id === reservationId)
  return item?.status_logs ?? []
}

function hasValidSchema(data) {
  return Array.isArray(data) && data.every((item) => {
    const payment = item?.payment
    const paymentStatusValid = payment?.status === 'paid' || payment?.status === 'pending'

    return (
      item &&
      typeof item.id === 'string' &&
      typeof item.booking_code === 'string' &&
      typeof item.user_name === 'string' &&
      typeof item.user_email === 'string' &&
      typeof item.user_phone === 'string' &&
      typeof item.room_number === 'string' &&
      typeof item.room_type_name === 'string' &&
      typeof item.room_image === 'string' &&
      typeof item.check_in === 'string' &&
      typeof item.check_out === 'string' &&
      typeof item.total_nights === 'number' &&
      typeof item.guest_count === 'number' &&
      typeof item.price_per_night === 'number' &&
      typeof item.total_price === 'number' &&
      typeof item.status === 'string' &&
      typeof item.created_at === 'string' &&
      payment &&
      PAYMENT_METHOD_VALUES.includes(payment.method) &&
      paymentStatusValid &&
      typeof payment.amount === 'number' &&
      payment.amount === item.total_price &&
      (payment.status !== 'pending' || (
        payment.method === 'tunai' &&
        payment.paid_at === null
      )) &&
      (payment.status !== 'paid' || (
        typeof payment.paid_at === 'string' &&
        payment.paid_at.length > 0
      ))
    )
  })
}

function readData() {
  const data = storage.get(STORAGE_KEY)
  if (!hasValidSchema(data)) {
    storage.set(STORAGE_KEY, SEED_DATA)
    return SEED_DATA
  }
  const lookup = roomLookup()
  const next = data.map((item) => normalizeItem(item, lookup))
  if (JSON.stringify(next) !== JSON.stringify(data)) {
    writeData(next)
  }
  return next
}

function writeData(data) {
  storage.set(STORAGE_KEY, data)
}

export function listReservasi() {
  return [...readData()].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
}

export function getReservasiById(id) {
  return readData().find((item) => item.id === id) ?? null
}

export function getStatusActions(item) {
  if (!item) return []
  const paid = item.payment?.status === 'paid'

  if (item.status === 'pending') {
    return [
      { next: 'cancelled', label: 'Batalkan', tone: 'danger' },
    ]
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

// POST /api/reservations/:id/cash-payment
export function recordCashPayment(reservationId) {
  const data = readData()
  const item = data.find((entry) => entry.id === reservationId)

  if (
    !item ||
    item.status !== 'pending' ||
    item.payment?.method !== 'tunai' ||
    item.payment?.status !== 'pending'
  ) {
    throw new Error('Pembayaran tidak dapat dicatat untuk reservasi ini.')
  }

  const now = new Date().toISOString()
  const next = data.map((entry) =>
    entry.id === reservationId
      ? {
          ...entry,
          status: 'confirmed',
          updated_at: now,
          payment: {
            method: 'tunai',
            status: 'paid',
            amount: item.total_price,
            paid_at: now,
          },
          status_logs: [
            ...(Array.isArray(entry.status_logs) ? entry.status_logs : []),
            normalizeLog({
              old_status: entry.status,
              new_status: 'confirmed',
              changed_by: 'Pengelola',
              changed_at: now,
              note: 'Pembayaran tunai dicatat',
            }, entry.id, 'confirmed', now, (entry.status_logs?.length ?? 0)),
          ].filter(Boolean),
        }
      : entry
  )

  // NOTE: validasi sebenarnya di backend
  writeData(next)
  syncKamarReservationState(next)
  return next.find((entry) => entry.id === reservationId)
}

export function updateReservasiStatus(id, nextStatus) {
  const data = readData()
  const item = data.find((entry) => entry.id === id)
  if (!item) {
    throw new Error('Reservasi tidak ditemukan.')
  }

  const allowed = TRANSITIONS[item.status] ?? []
  if (!allowed.includes(nextStatus)) {
    throw new Error('Perubahan status reservasi tidak diizinkan.')
  }

  if (nextStatus === 'checked_in' && item.payment?.status !== 'paid') {
    throw new Error('Check-in ditolak: pembayaran belum lunas.')
  }

  const now = new Date().toISOString()
  const next = data.map((entry) =>
    entry.id === id
      ? {
          ...entry,
          status: nextStatus,
          updated_at: now,
          status_logs: [
            ...(Array.isArray(entry.status_logs) ? entry.status_logs : []),
            normalizeLog({
              old_status: entry.status,
              new_status: nextStatus,
              changed_by: 'Pengelola',
              changed_at: now,
              note: '',
            }, entry.id, nextStatus, now, (entry.status_logs?.length ?? 0)),
          ].filter(Boolean),
        }
      : entry
  )
  writeData(next)
  syncKamarReservationState(next)
  return next.find((entry) => entry.id === id)
}
