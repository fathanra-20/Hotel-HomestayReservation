import { storage } from './storage'
import {
  listTipeKamar,
  removeFasilitasFromTipeKamar,
  renameFasilitasInTipeKamar,
  setFasilitasUsage,
} from './tipeKamarService'

const STORAGE_KEY = 'fasilitas'

const SEED_DATA = [
  { id: 'FS-001', name: 'AC', icon: 'ac' },
  { id: 'FS-002', name: 'TV', icon: 'tv' },
  { id: 'FS-003', name: 'Water Heater', icon: 'water-heater' },
  { id: 'FS-004', name: 'Balkon', icon: 'balcony' },
  { id: 'FS-005', name: 'WiFi', icon: 'wifi' },
  { id: 'FS-006', name: 'PlayStation 5', icon: 'gamepad' },
  { id: 'FS-007', name: 'Mini Bar', icon: 'minibar' },
]

function hasValidSchema(data) {
  return Array.isArray(data) && data.every((item) =>
    item &&
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    typeof item.icon === 'string'
  )
}

function readData() {
  const data = storage.get(STORAGE_KEY)
  if (!hasValidSchema(data)) {
    storage.set(STORAGE_KEY, SEED_DATA)
    return SEED_DATA
  }
  return data
}

function writeData(data) {
  storage.set(STORAGE_KEY, data)
}

function isDuplicateName(name, excludeId) {
  const normalized = String(name).trim().toLowerCase()
  return readData().some((item) => item.name.toLowerCase() === normalized && item.id !== excludeId)
}

export function countRoomTypes(name) {
  return listTipeKamar().filter((item) => item.fasilitas.includes(name)).length
}

function withRoomTypes(item, tipeKamar) {
  const roomTypes = tipeKamar
    .filter((tipe) => tipe.fasilitas.includes(item.name))
    .map((tipe) => ({ id: tipe.id, name: tipe.tipeKamar }))
  return {
    ...item,
    room_types: roomTypes,
    room_types_count: roomTypes.length,
  }
}

export function listFasilitas() {
  const tipeKamar = listTipeKamar()
  return readData().map((item) => withRoomTypes(item, tipeKamar))
}

export function getFasilitasById(id) {
  const item = readData().find((entry) => entry.id === id)
  if (!item) return null
  return withRoomTypes(item, listTipeKamar())
}

export function isNamaFasilitasTaken(name, excludeId) {
  return isDuplicateName(name, excludeId)
}

export function createFasilitas(payload) {
  const name = String(payload.name ?? '').trim()
  if (!name) {
    throw new Error('Nama fasilitas wajib diisi.')
  }
  if (isDuplicateName(name)) {
    throw new Error('Nama fasilitas sudah digunakan.')
  }
  const data = readData()
  const item = {
    id: `FS-${Date.now()}`,
    name,
    icon: payload.icon,
  }
  const next = [item, ...data]
  writeData(next)
  return withRoomTypes(item, listTipeKamar())
}

export function updateFasilitas(id, payload) {
  const name = String(payload.name ?? '').trim()
  if (!name) {
    throw new Error('Nama fasilitas wajib diisi.')
  }
  if (isDuplicateName(name, id)) {
    throw new Error('Nama fasilitas sudah digunakan.')
  }
  const data = readData()
  const existing = data.find((entry) => entry.id === id)
  if (!existing) {
    throw new Error('Fasilitas tidak ditemukan.')
  }
  if (existing.name !== name) {
    renameFasilitasInTipeKamar(existing.name, name)
  }
  const next = data.map((item) =>
    item.id === id
      ? { ...item, name, icon: payload.icon }
      : item
  )
  writeData(next)
  return withRoomTypes(next.find((item) => item.id === id), listTipeKamar())
}

export function updateFasilitasUsage(id, tipeKamarIds) {
  const data = readData()
  const existing = data.find((entry) => entry.id === id)
  if (!existing) {
    throw new Error('Fasilitas tidak ditemukan.')
  }
  setFasilitasUsage(existing.name, tipeKamarIds)
  return withRoomTypes(existing, listTipeKamar())
}

export function deleteFasilitas(id) {
  const data = readData()
  const item = data.find((entry) => entry.id === id)
  if (!item) return data
  removeFasilitasFromTipeKamar(item.name)
  const next = data.filter((entry) => entry.id !== id)
  writeData(next)
  return next
}
