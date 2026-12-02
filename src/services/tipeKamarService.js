import { storage } from './storage'

const STORAGE_KEY = 'tipeKamar'

const FACILITIES = ['AC', 'TV', 'Water Heater', 'Balkon', 'WiFi', 'PlayStation 5', 'Mini Bar']

const SEED_DATA = [
  {
    id: 'TK-001',
    tipeKamar: 'Deluxe',
    jumlahKamar: 10,
    hargaPermalam: 750000,
    fasilitas: ['AC', 'TV', 'WiFi'],
  },
  {
    id: 'TK-002',
    tipeKamar: 'Superior',
    jumlahKamar: 8,
    hargaPermalam: 550000,
    fasilitas: ['AC', 'TV', 'Water Heater'],
  },
  {
    id: 'TK-003',
    tipeKamar: 'Suite',
    jumlahKamar: 4,
    hargaPermalam: 1200000,
    fasilitas: ['AC', 'TV', 'WiFi', 'Balkon', 'Mini Bar'],
  },
  {
    id: 'TK-004',
    tipeKamar: 'Regular',
    jumlahKamar: 12,
    hargaPermalam: 400000,
    fasilitas: ['AC', 'TV', 'WiFi'],
  },
]

function hasValidSchema(data) {
  return Array.isArray(data) && data.every((item) => item && typeof item.tipeKamar === 'string' && typeof item.jumlahKamar === 'number' && Array.isArray(item.fasilitas))
}

function readData() {
  const data = storage.get(STORAGE_KEY)
  if (!hasValidSchema(data)) {
    storage.set(STORAGE_KEY, SEED_DATA)
    return SEED_DATA
  }
  const existingTypes = new Set(data.map((item) => item.tipeKamar))
  const missing = SEED_DATA.filter((item) => !existingTypes.has(item.tipeKamar))
  if (missing.length > 0) {
    const next = [...data, ...missing]
    writeData(next)
    return next
  }
  return data
}

function writeData(data) {
  storage.set(STORAGE_KEY, data)
}

export const TIPE_KAMAR_OPTIONS = ['Deluxe', 'Superior', 'Suite', 'Regular']
export const FASILITAS_OPTIONS = FACILITIES

export function listTipeKamar() {
  return readData()
}

export function createTipeKamar(payload) {
  const data = readData()
  const item = {
    id: `TK-${Date.now()}`,
    tipeKamar: payload.tipeKamar,
    jumlahKamar: Number(payload.jumlahKamar),
    hargaPermalam: Number(payload.hargaPermalam),
    fasilitas: payload.fasilitas,
  }
  const next = [item, ...data]
  writeData(next)
  return item
}

export function updateTipeKamar(id, payload) {
  const data = readData()
  const next = data.map((item) =>
    item.id === id
      ? {
          ...item,
          tipeKamar: payload.tipeKamar,
          jumlahKamar: Number(payload.jumlahKamar),
          hargaPermalam: Number(payload.hargaPermalam),
          fasilitas: payload.fasilitas,
        }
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