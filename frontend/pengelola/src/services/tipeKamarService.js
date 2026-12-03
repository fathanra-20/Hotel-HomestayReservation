import { storage } from './storage'

const STORAGE_KEY = 'tipeKamar'

const SEED_DATA = [
  {
    id: 'TK-001',
    tipeKamar: 'Deluxe',
    jumlahKamar: 10,
    hargaPermalam: 750000,
    description: '',
    capacity: 2,
    image: '',
    fasilitas: ['AC', 'TV', 'WiFi'],
  },
  {
    id: 'TK-002',
    tipeKamar: 'Superior',
    jumlahKamar: 8,
    hargaPermalam: 550000,
    description: '',
    capacity: 2,
    image: '',
    fasilitas: ['AC', 'TV', 'Water Heater'],
  },
  {
    id: 'TK-003',
    tipeKamar: 'Suite',
    jumlahKamar: 4,
    hargaPermalam: 1200000,
    description: '',
    capacity: 4,
    image: '',
    fasilitas: ['AC', 'TV', 'WiFi', 'Balkon', 'Mini Bar'],
  },
  {
    id: 'TK-004',
    tipeKamar: 'Regular',
    jumlahKamar: 12,
    hargaPermalam: 400000,
    description: '',
    capacity: 2,
    image: '',
    fasilitas: ['AC', 'TV', 'WiFi'],
  },
]

// FE↔ERD adapter: accepts Indonesian FE fields and ERD-style aliases.
function normalizeTipeKamarPayload(payload = {}) {
  return {
    tipeKamar: String(payload.tipeKamar ?? payload.name ?? '').trim(),
    hargaPermalam: Number(payload.hargaPermalam ?? payload.price_per_night ?? payload.price ?? 0),
    description: typeof payload.description === 'string' ? payload.description : '',
    capacity: Number(payload.capacity ?? 1),
    image: typeof payload.image === 'string' ? payload.image : '',
  }
}

function getFacilityIdByName(name) {
  const facilities = storage.get('fasilitas')
  if (!Array.isArray(facilities)) return null
  const found = facilities.find((f) => String(f?.name ?? '').toLowerCase() === String(name ?? '').toLowerCase())
  return found?.id ?? null
}

function normalizeItem(item) {
  const normalized = normalizeTipeKamarPayload(item)
  const fasilitas = Array.isArray(item.fasilitas) ? item.fasilitas : Array.isArray(item.facilities) ? item.facilities : []
  return {
    ...item,
    id: item.id ?? null,
    tipeKamar: normalized.tipeKamar || String(item.tipeKamar ?? '').trim(),
    hargaPermalam: Number.isFinite(normalized.hargaPermalam) ? normalized.hargaPermalam : Number(item.hargaPermalam) || 0,
    description: normalized.description,
    capacity: Number.isFinite(normalized.capacity) && normalized.capacity > 0 ? normalized.capacity : 1,
    image: normalized.image,
    fasilitas,
    // ERD-ready aliases (non-breaking, FE still uses Indonesian fields)
    name: normalized.tipeKamar || String(item.tipeKamar ?? item.name ?? '').trim(),
    price_per_night: Number.isFinite(normalized.hargaPermalam) ? normalized.hargaPermalam : Number(item.hargaPermalam) || 0,
  }
}

export function getRoomTypeFacilityRelations() {
  const facilities = storage.get('fasilitas')
  const facilityList = Array.isArray(facilities) ? facilities : []
  const byName = new Map(facilityList.map((f) => [String(f.name ?? '').toLowerCase(), f.id]))
  return readData().flatMap((type) =>
    (Array.isArray(type.fasilitas) ? type.fasilitas : [])
      .map((name) => ({ room_type_id: type.id, facility_id: byName.get(String(name).toLowerCase()) ?? null, facility_name: name }))
      .filter((rel) => rel.facility_id)
  )
}

function hasValidSchema(data) {
  return Array.isArray(data) && data.every((item) =>
    item &&
    typeof item.tipeKamar === 'string' &&
    typeof item.jumlahKamar === 'number' &&
    typeof item.hargaPermalam === 'number' &&
    Array.isArray(item.fasilitas)
  )
}

function readData() {
  let data = storage.get(STORAGE_KEY)
  if (!hasValidSchema(data)) {
    storage.set(STORAGE_KEY, SEED_DATA)
    data = SEED_DATA
  }
  const existingTypes = new Set(data.map((item) => item.tipeKamar))
  const missing = SEED_DATA.filter((item) => !existingTypes.has(item.tipeKamar))
  let next = [...data, ...missing].map(normalizeItem)

  const facilities = storage.get('fasilitas')
  if (Array.isArray(facilities) && facilities.every((item) => item && typeof item.name === 'string')) {
    const validFacilities = new Set(facilities.map((item) => item.name))
    next = next.map((item) => ({
      ...item,
      fasilitas: Array.isArray(item.fasilitas)
        ? item.fasilitas.filter((facility) => validFacilities.has(facility))
        : [],
    }))
  }

  const rooms = storage.get('kamar') ?? [
    { tipeKamar: 'Deluxe' },
    { tipeKamar: 'Deluxe' },
    { tipeKamar: 'Superior' },
    { tipeKamar: 'Suite' },
    { tipeKamar: 'Deluxe' },
    { tipeKamar: 'Suite' },
    { tipeKamar: 'Superior' },
    { tipeKamar: 'Regular' },
  ]
  next = next.map((item) => ({
    ...item,
    jumlahKamar: rooms.filter((room) => room?.tipeKamar === item.tipeKamar).length,
  }))

  if (JSON.stringify(next) !== JSON.stringify(data)) {
    writeData(next)
  }
  return next
}

function writeData(data) {
  storage.set(STORAGE_KEY, data)
}

export const TIPE_KAMAR_OPTIONS = ['Deluxe', 'Superior', 'Suite', 'Regular']

export function listTipeKamar() {
  return readData()
}

export function createTipeKamar(payload) {
  const data = readData()
  const p = normalizeTipeKamarPayload(payload)
  const item = normalizeItem({
    id: `TK-${Date.now()}`,
    ...p,
    tipeKamar: p.tipeKamar,
    hargaPermalam: p.hargaPermalam,
    jumlahKamar: 0,
    fasilitas: [],
  })
  const next = [item, ...data]
  writeData(next)
  return item
}

export function updateTipeKamar(id, payload) {
  const data = readData()
  const p = normalizeTipeKamarPayload(payload)
  const next = data.map((item) =>
    item.id === id
      ? normalizeItem({
          ...item,
          ...p,
          tipeKamar: p.tipeKamar || item.tipeKamar,
          hargaPermalam: Number.isFinite(p.hargaPermalam) ? p.hargaPermalam : item.hargaPermalam,
          jumlahKamar: item.jumlahKamar,
          fasilitas: item.fasilitas,
        })
      : item,
  )
  writeData(next)
  return next.find((item) => item.id === id)
}

export function deleteTipeKamar(id) {
  const data = readData()
  const next = data.filter((item) => item.id !== id)
  writeData(next)
  return next
}

export function renameFasilitasInTipeKamar(oldName, newName) {
  const data = readData()
  const next = data.map((item) =>
    item.fasilitas.includes(oldName)
      ? {
          ...item,
          fasilitas: item.fasilitas.map((facility) => (facility === oldName ? newName : facility)),
        }
      : item,
  )
  writeData(next)
  return next
}

export function removeFasilitasFromTipeKamar(name) {
  const data = readData()
  const next = data.map((item) =>
    item.fasilitas.includes(name)
      ? { ...item, fasilitas: item.fasilitas.filter((facility) => facility !== name) }
      : item,
  )
  writeData(next)
  return next
}

export function setFasilitasUsage(name, tipeKamarIds) {
  const selectedIds = new Set(tipeKamarIds)
  const data = readData()
  const next = data.map((item) => {
    const shouldUse = selectedIds.has(item.id)
    const usesFacility = item.fasilitas.includes(name)
    if (shouldUse && !usesFacility) {
      return { ...item, fasilitas: [...item.fasilitas, name] }
    }
    if (!shouldUse && usesFacility) {
      return { ...item, fasilitas: item.fasilitas.filter((facility) => facility !== name) }
    }
    return item
  })
  writeData(next)
  return next
}