import { PAYMENT_METHOD_VALUES } from '../constants/paymentMethod'
import { storage } from './storage'
import { syncKamarReservationState } from './kamarService'
import { DEMO_ROOMS, DEMO_ROOM_TYPES } from '../mock/demoMasterData'

const STORAGE_KEY = 'reservasi'

const DEMO_DATA_VERSION_KEY = 'reservasiDemoVersion'
const DEMO_DATA_VERSION = 'rise-customer-demo-v2'

const DEMO_CUSTOMERS = [
  { name: 'Budi Santoso', email: 'budi.santoso@example.com', phone: '0812-0000-0001' },
  { name: 'Sari Dewi', email: 'sari.dewi@example.com', phone: '0812-0000-0002' },
  { name: 'Rina Kartika', email: 'rina.kartika@example.com', phone: '0812-0000-0003' },
  { name: 'Doni Pratama', email: 'doni.pratama@example.com', phone: '0812-0000-0004' },
  { name: 'Maya Lestari', email: 'maya.lestari@example.com', phone: '0812-0000-0005' },
  { name: 'Fikri Ramadhan', email: 'fikri.ramadhan@example.com', phone: '0812-0000-0006' },
  { name: 'Lina Marlina', email: 'lina.marlina@example.com', phone: '0812-0000-0007' },
  { name: 'Agus Setiawan', email: 'agus.setiawan@example.com', phone: '0812-0000-0008' },
  { name: 'Tiara Anggraini', email: 'tiara.anggraini@example.com', phone: '0812-0000-0009' },
  { name: 'Rafi Hakim', email: 'rafi.hakim@example.com', phone: '0812-0000-0010' },
]

const RESERVATION_SEEDS = [
  { sequence: 1, bookingCode: 'RH-261112-001', customerIndex: 0, roomNumber: 'SV-101', checkIn: '2026-11-14', checkOut: '2026-11-16', guestCount: 2, status: 'completed', createdOn: '2026-11-12', paymentMethod: 'qris', paidAt: '2026-11-12T10:20:00+07:00' },
  { sequence: 2, bookingCode: 'RH-261114-002', customerIndex: 1, roomNumber: 'OH-201', checkIn: '2026-11-18', checkOut: '2026-11-21', guestCount: 2, status: 'completed', createdOn: '2026-11-14', paymentMethod: 'transfer', paidAt: '2026-11-14T15:45:00+07:00' },
  { sequence: 3, bookingCode: 'RH-261120-003', customerIndex: 2, roomNumber: 'SV-102', checkIn: '2026-11-22', checkOut: '2026-11-24', guestCount: 3, status: 'completed', createdOn: '2026-11-20', paymentMethod: 'ewallet', paidAt: '2026-11-20T08:30:00+07:00' },
  { sequence: 4, bookingCode: 'RH-261122-004', customerIndex: 3, roomNumber: 'RP-301', checkIn: '2026-11-25', checkOut: '2026-11-27', guestCount: 4, status: 'completed', createdOn: '2026-11-22', paymentMethod: 'kartu', paidAt: '2026-11-22T19:05:00+07:00' },
  { sequence: 5, bookingCode: 'RH-261124-005', customerIndex: 4, roomNumber: 'HC-401', checkIn: '2026-11-27', checkOut: '2026-11-28', guestCount: 1, status: 'completed', createdOn: '2026-11-24', paymentMethod: 'tunai', paidAt: '2026-11-27T13:30:00+07:00' },
  { sequence: 6, bookingCode: 'RH-261125-006', customerIndex: 5, roomNumber: 'HC-402', checkIn: '2026-11-30', checkOut: '2026-12-02', guestCount: 2, status: 'cancelled', createdOn: '2026-11-25' },
  { sequence: 7, bookingCode: 'RH-261128-007', customerIndex: 6, roomNumber: 'HC-403', checkIn: '2026-12-05', checkOut: '2026-12-07', guestCount: 2, status: 'cancelled', createdOn: '2026-11-28' },
  { sequence: 8, bookingCode: 'RH-261128-008', customerIndex: 7, roomNumber: 'SV-101', checkIn: '2026-11-30', checkOut: '2026-12-03', guestCount: 2, status: 'checked_in', createdOn: '2026-11-28', paymentMethod: 'transfer', paidAt: '2026-11-28T11:00:00+07:00' },
  { sequence: 9, bookingCode: 'RH-261130-009', customerIndex: 8, roomNumber: 'OH-201', checkIn: '2026-12-02', checkOut: '2026-12-04', guestCount: 2, status: 'checked_in', createdOn: '2026-11-30', paymentMethod: 'qris', paidAt: '2026-11-30T16:40:00+07:00' },
  { sequence: 10, bookingCode: 'RH-261201-010', customerIndex: 9, roomNumber: 'RP-301', checkIn: '2026-12-02', checkOut: '2026-12-06', guestCount: 4, status: 'checked_in', createdOn: '2026-12-01', paymentMethod: 'ewallet', paidAt: '2026-12-01T20:15:00+07:00' },
  { sequence: 11, bookingCode: 'RH-261201-011', customerIndex: 1, roomNumber: 'SV-101', checkIn: '2026-12-06', checkOut: '2026-12-08', guestCount: 2, status: 'confirmed', createdOn: '2026-12-01', paymentMethod: 'tunai', paidAt: '2026-12-02T14:10:00+07:00' },
  { sequence: 12, bookingCode: 'RH-261202-012', customerIndex: 2, roomNumber: 'OH-202', checkIn: '2026-12-03', checkOut: '2026-12-06', guestCount: 2, status: 'confirmed', createdOn: '2026-12-02', paymentMethod: 'qris', paidAt: '2026-12-02T09:25:00+07:00' },
  { sequence: 13, bookingCode: 'RH-261202-013', customerIndex: 3, roomNumber: 'SV-102', checkIn: '2026-12-04', checkOut: '2026-12-07', guestCount: 3, status: 'confirmed', createdOn: '2026-12-02', paymentMethod: 'transfer', paidAt: '2026-12-02T17:50:00+07:00' },
  { sequence: 14, bookingCode: 'RH-261202-014', customerIndex: 4, roomNumber: 'SV-102', checkIn: '2026-12-08', checkOut: '2026-12-12', guestCount: 3, status: 'confirmed', createdOn: '2026-12-02', paymentMethod: 'ewallet', paidAt: '2026-12-02T21:00:00+07:00' },
  { sequence: 15, bookingCode: 'RH-261202-015', customerIndex: 5, roomNumber: 'HC-401', checkIn: '2026-12-05', checkOut: '2026-12-06', guestCount: 2, status: 'pending', createdOn: '2026-12-02', paymentMethod: 'tunai', paymentDeadline: '2026-12-04T12:00:00+07:00' },
  { sequence: 16, bookingCode: 'RH-261203-016', customerIndex: 6, roomNumber: 'OH-202', checkIn: '2026-12-10', checkOut: '2026-12-13', guestCount: 2, status: 'pending', createdOn: '2026-12-03', paymentMethod: 'tunai', paymentDeadline: '2026-12-09T12:00:00+07:00' },
  { sequence: 17, bookingCode: 'RH-261203-017', customerIndex: 7, roomNumber: 'SV-102', checkIn: '2026-12-12', checkOut: '2026-12-15', guestCount: 3, status: 'pending', createdOn: '2026-12-03', paymentMethod: 'tunai', paymentDeadline: '2026-12-11T12:00:00+07:00' },
]

function totalNightsBetween(checkIn, checkOut) {
  const [startYear, startMonth, startDay] = checkIn.split('-').map(Number)
  const [endYear, endMonth, endDay] = checkOut.split('-').map(Number)
  const startTime = Date.UTC(startYear, startMonth - 1, startDay)
  const endTime = Date.UTC(endYear, endMonth - 1, endDay)
  return (endTime - startTime) / 86400000
}

function makeSeedStatusLog(oldStatus, newStatus, changedBy, changedAt, note) {
  return {
    old_status: oldStatus,
    new_status: newStatus,
    changed_by: changedBy,
    changed_at: changedAt,
    note,
  }
}

function addOneDay(timestamp) {
  const [year, month, day] = timestamp.slice(0, 10).split('-').map(Number)
  const nextDay = new Date(Date.UTC(year, month - 1, day) + 86400000)
  return `${nextDay.toISOString().slice(0, 10)}${timestamp.slice(10)}`
}

function buildSeedStatusLogs(seed, createdAt) {
  if (seed.status === 'cancelled') {
    return [
      makeSeedStatusLog('pending', 'cancelled', 'Admin', addOneDay(createdAt), 'Reservasi dibatalkan'),
    ]
  }

  if (seed.status === 'pending') {
    return [makeSeedStatusLog(null, 'pending', 'Sistem', createdAt, 'Reservasi dibuat')]
  }

  const isCashPayment = seed.paymentMethod === 'tunai'
  const logs = [makeSeedStatusLog(
    isCashPayment ? 'pending' : null,
    'confirmed',
    isCashPayment ? 'Admin' : 'Sistem',
    seed.paidAt,
    isCashPayment ? 'Pembayaran tunai dicatat' : 'Pembayaran diterima',
  )]

  if (seed.status === 'checked_in' || seed.status === 'completed') {
    logs.push(makeSeedStatusLog(
      'confirmed',
      'checked_in',
      'Admin',
      `${seed.checkIn}T14:00:00+07:00`,
      'Tamu check-in',
    ))
  }
  if (seed.status === 'completed') {
    logs.push(makeSeedStatusLog(
      'checked_in',
      'completed',
      'Admin',
      `${seed.checkOut}T12:00:00+07:00`,
      'Tamu check-out',
    ))
  }
  return logs
}

const DEMO_ROOMS_BY_NUMBER = new Map(DEMO_ROOMS.map((room) => [room.nomorKamar, room]))
const DEMO_ROOM_TYPES_BY_ID = new Map(DEMO_ROOM_TYPES.map((roomType) => [roomType.id, roomType]))

const SEED_DATA = RESERVATION_SEEDS.map((seed) => {
  const customer = DEMO_CUSTOMERS[seed.customerIndex]
  const room = DEMO_ROOMS_BY_NUMBER.get(seed.roomNumber)
  const roomType = DEMO_ROOM_TYPES_BY_ID.get(room?.room_type_id)
  if (!room || !roomType) {
    throw new Error(`Seed reservasi ${seed.bookingCode} merujuk ke kamar atau tipe kamar yang tidak tersedia.`)
  }
  if (seed.guestCount > roomType.capacity) {
    throw new Error(`Jumlah tamu pada reservasi ${seed.bookingCode} melebihi kapasitas tipe kamar.`)
  }
  const createdAt = `${seed.createdOn}T08:${String(seed.sequence).padStart(2, '0')}:00+07:00`
  const totalNights = totalNightsBetween(seed.checkIn, seed.checkOut)
  const totalPrice = totalNights * room.hargaPermalam
  const payment = seed.paymentMethod
    ? {
        payment_code: seed.bookingCode.replace(/^RH-/, 'PAY-'),
        method: seed.paymentMethod,
        status: seed.paymentDeadline ? 'pending' : 'paid',
        amount: totalPrice,
        paid_at: seed.paidAt ?? null,
      }
    : null
  const statusLogs = buildSeedStatusLogs(seed, createdAt)

  return {
    id: `RSV-${String(seed.sequence).padStart(3, '0')}`,
    booking_code: seed.bookingCode,
    user_id: null,
    user_name: customer.name,
    user_email: customer.email,
    user_phone: customer.phone,
    room_id: room.id,
    room_type_id: room.room_type_id,
    room_number: seed.roomNumber,
    room_type_name: roomType.tipeKamar,
    room_image: room.foto,
    check_in: seed.checkIn,
    check_out: seed.checkOut,
    total_nights: totalNights,
    guest_count: seed.guestCount,
    price_per_night: room.hargaPermalam,
    total_price: totalPrice,
    status: seed.status,
    payment_deadline: seed.paymentDeadline ?? null,
    created_at: createdAt,
    updated_at: statusLogs[statusLogs.length - 1]?.changed_at ?? createdAt,
    payment,
    status_logs: statusLogs,
  }
})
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
    const paymentValid = payment === null
      ? item?.status === 'cancelled'
      : Boolean(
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
      paymentValid
    )
  })
}

function readData() {
  let data = storage.get(STORAGE_KEY)
  const storedVersion = storage.get(DEMO_DATA_VERSION_KEY)
  if (storedVersion !== DEMO_DATA_VERSION) {
    data = SEED_DATA
    storage.set(STORAGE_KEY, SEED_DATA)
    storage.set(DEMO_DATA_VERSION_KEY, DEMO_DATA_VERSION)
  } else if (!hasValidSchema(data)) {
    data = SEED_DATA
    storage.set(STORAGE_KEY, SEED_DATA)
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
