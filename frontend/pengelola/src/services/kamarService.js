import { storage } from './storage'
import { listTipeKamar } from './tipeKamarService'

const STORAGE_KEY = 'kamar'

const SEED_DATA = [
  { id: 'KM-001', name: 'Kamar 101', nomorKamar: '101', room_type_id: 'TK-001', tipeKamar: 'Deluxe', hargaPermalam: 750000, status: 'Aktif', foto: '', reservasiAktif: false },
  { id: 'KM-002', name: 'Kamar 102', nomorKamar: '102', room_type_id: 'TK-001', tipeKamar: 'Deluxe', hargaPermalam: 750000, status: 'Maintenance', foto: '', reservasiAktif: false },
  { id: 'KM-003', name: 'Kamar 105', nomorKamar: '105', room_type_id: 'TK-002', tipeKamar: 'Superior', hargaPermalam: 550000, status: 'Aktif', foto: '', reservasiAktif: true },
  { id: 'KM-004', name: 'Kamar 201', nomorKamar: '201', room_type_id: 'TK-003', tipeKamar: 'Suite', hargaPermalam: 1200000, status: 'Aktif', foto: '', reservasiAktif: false },
  { id: 'KM-005', name: 'Kamar 203', nomorKamar: '203', room_type_id: 'TK-001', tipeKamar: 'Deluxe', hargaPermalam: 750000, status: 'Aktif', foto: '', reservasiAktif: true },
  { id: 'KM-006', name: 'Kamar 301', nomorKamar: '301', room_type_id: 'TK-003', tipeKamar: 'Suite', hargaPermalam: 1200000, status: 'Maintenance', foto: '', reservasiAktif: false },
  { id: 'KM-007', name: 'Kamar 106', nomorKamar: '106', room_type_id: 'TK-002', tipeKamar: 'Superior', hargaPermalam: 550000, status: 'Aktif', foto: '', reservasiAktif: false },
  { id: 'KM-008', name: 'Kamar 107', nomorKamar: '107', room_type_id: 'TK-004', tipeKamar: 'Regular', hargaPermalam: 400000, status: 'Aktif', foto: '', reservasiAktif: false },
]

// FE status values; mapped for future ERD/backend ENUM alignment.
export const KAMAR_STATUS_OPTIONS = [
  { value: 'Aktif', label: 'Aktif' },
  { value: 'Maintenance', label: 'Maintenance' },
]

export const KAMAR_STATUS_VALUES = KAMAR_STATUS_OPTIONS.map((option) => option.value)

function normalizeStatus(status) {
  const value = String(status ?? '').trim().toLowerCase()
  if (value === 'maintenance' || value === 'perawatan') return 'Maintenance'
  return 'Aktif'
}

function resolveRoomType(item, tipeKamarList = listTipeKamar()) {
  const roomTypeId = item.room_type_id ?? item.roomTypeId ?? null
  const typeName = item.tipeKamar ?? item.room_type_name ?? item.roomTypeName ?? ''
  const byId = roomTypeId ? tipeKamarList.find((t) => t.id === roomTypeId) : null
  const byName = typeName ? tipeKamarList.find((t) => t.tipeKamar === typeName || t.name === typeName) : null
  const type = byId ?? byName ?? null
  return {
    room_type_id: type?.id ?? roomTypeId ?? null,
    tipeKamar: type?.tipeKamar ?? String(typeName ?? '').trim(),
  }
}

// FE↔ERD adapter: accepts Indonesian FE fields and ERD-style aliases.
function normalizeKamarPayload(payload = {}) {
  return {
    name: String(payload.name ?? '').trim(),
    nomorKamar: String(payload.nomorKamar ?? payload.room_number ?? payload.roomNumber ?? '').trim(),
    room_type_id: payload.room_type_id ?? payload.roomTypeId ?? null,
    tipeKamar: String(payload.tipeKamar ?? payload.room_type_name ?? payload.roomTypeName ?? '').trim(),
    hargaPermalam: Number(payload.hargaPermalam ?? payload.price_per_night ?? payload.price ?? 0),
    status: payload.status ?? 'Aktif',
    foto: typeof payload.foto === 'string' ? payload.foto : typeof payload.image === 'string' ? payload.image : '',
  }
}

function normalizeItem(item, tipeKamarList = listTipeKamar()) {
  const p = normalizeKamarPayload(item)
  const roomType = resolveRoomType({ ...item, ...p }, tipeKamarList)
  return {
    ...item,
    name: p.name || (p.nomorKamar ? `Kamar ${p.nomorKamar}` : 'Kamar'),
    nomorKamar: p.nomorKamar,
    room_type_id: roomType.room_type_id,
    tipeKamar: roomType.tipeKamar,
    hargaPermalam: Number.isFinite(p.hargaPermalam) ? p.hargaPermalam : Number(item.hargaPermalam) || 0,
    status: normalizeStatus(item.status),
    foto: p.foto,
    reservasiAktif: Boolean(item.reservasiAktif),
    // ERD-ready aliases
    room_number: p.nomorKamar,
  }
}

function hasValidSchema(data) {
  return Array.isArray(data) && data.every((item) =>
    item &&
    typeof item.id === 'string' &&
    typeof item.nomorKamar === 'string' &&
    typeof item.tipeKamar === 'string' &&
    typeof item.hargaPermalam === 'number' &&
    typeof item.status === 'string' &&
    typeof item.foto === 'string' &&
    typeof item.reservasiAktif === 'boolean'
  )
}

function readData() {
  const data = storage.get(STORAGE_KEY)
  if (!hasValidSchema(data)) {
    storage.set(STORAGE_KEY, SEED_DATA)
    return SEED_DATA
  }
  const tipeKamarList = listTipeKamar()
  const next = data.map((item) => normalizeItem(item, tipeKamarList))
  if (JSON.stringify(next) !== JSON.stringify(data)) {
    writeData(next)
  }
  return next
}

function writeData(data) {
  storage.set(STORAGE_KEY, data)
}

export function syncKamarReservationState(reservations) {
  const activeRoomNumbers = new Set(
    reservations
      .filter((reservation) => ['pending', 'confirmed', 'checked_in'].includes(reservation.status))
      .map((reservation) => String(reservation.room_number))
  )

  const data = readData()
  const next = data.map((room) => ({
    ...room,
    reservasiAktif: activeRoomNumbers.has(String(room.nomorKamar)),
  }))
  writeData(next)
  return next
}

function isDuplicateNomor(nomor, excludeId) {
  const data = readData()
  return data.some((item) => item.nomorKamar.toLowerCase() === String(nomor).trim().toLowerCase() && item.id !== excludeId)
}

export function listKamar() {
  return readData()
}

export function getKamarById(id) {
  return readData().find((item) => item.id === id) ?? null
}

export function createKamar(payload) {
  const p = normalizeKamarPayload(payload)
  if (isDuplicateNomor(p.nomorKamar)) {
    throw new Error('Nomor kamar sudah digunakan.')
  }
  const data = readData()
  const roomType = resolveRoomType(p)
  const item = normalizeItem({
    id: `KM-${Date.now()}`,
    ...p,
    room_type_id: roomType.room_type_id,
    tipeKamar: roomType.tipeKamar || p.tipeKamar,
    reservasiAktif: false,
  })
  const next = [item, ...data]
  writeData(next)
  return item
}

export function updateKamar(id, payload) {
  const p = normalizeKamarPayload(payload)
  if (isDuplicateNomor(p.nomorKamar, id)) {
    throw new Error('Nomor kamar sudah digunakan.')
  }
  const data = readData()
  const current = data.find((item) => item.id === id)
  if (!current) throw new Error('Kamar tidak ditemukan.')
  const oldNumber = current.nomorKamar
  const newNumber = p.nomorKamar
  const roomType = resolveRoomType(p)
  const next = data.map((item) =>
    item.id === id
      ? normalizeItem({
          ...item,
          ...p,
          name: p.name || `Kamar ${newNumber}`,
          nomorKamar: newNumber,
          room_type_id: roomType.room_type_id,
          tipeKamar: roomType.tipeKamar || p.tipeKamar,
          foto: p.foto || item.foto,
        })
      : item
  )
  writeData(next)

  const updated = next.find((item) => item.id === id)
  const reservations = storage.get('reservasi')
  if (Array.isArray(reservations)) {
    const nextReservations = reservations.map((reservation) => {
      const matches = reservation.room_id === id || reservation.room_number === oldNumber
      if (!matches) return reservation
      return {
        ...reservation,
        room_id: id,
        room_number: newNumber,
        room_type_id: updated?.room_type_id ?? reservation.room_type_id ?? null,
        room_type_name: updated?.tipeKamar ?? payload.tipeKamar,
      }
    })
    if (JSON.stringify(nextReservations) !== JSON.stringify(reservations)) {
      storage.set('reservasi', nextReservations)
      syncKamarReservationState(nextReservations)
    }
  }

  return updated
}

export function deleteKamar(id) {
  const data = readData()
  const item = data.find((entry) => entry.id === id)
  if (!item) return data
  if (item.reservasiAktif) {
    throw new Error('Kamar memiliki reservasi aktif dan tidak dapat dihapus.')
  }
  const next = data.filter((entry) => entry.id !== id)
  writeData(next)
  return next
}