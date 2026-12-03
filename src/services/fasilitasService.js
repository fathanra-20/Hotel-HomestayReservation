import { storage } from './storage'
import { DEMO_FACILITIES } from '../mock/demoMasterData'
import {
  listTipeKamar,
  removeFasilitasFromTipeKamar,
  renameFasilitasInTipeKamar,
  setFasilitasUsage,
} from './tipeKamarService'

const STORAGE_KEY = 'fasilitas'
const ICON_MIGRATION_KEY = 'fasilitasIconDemoVersion'
const ICON_MIGRATION_VERSION = 'rise-facility-icons-v1'

const SEED_DATA = DEMO_FACILITIES
const FACILITY_ICON_MIGRATIONS = new Map([
  ['FS-1796310964220', { name: 'Ocean View', from: 'pool', to: 'ocean-view' }],
  ['FS-1796310220159', { name: 'Audio Ambient', from: 'tv', to: 'audio' }],
  ['FS-1796310204894', { name: 'Espresso & Tea', from: 'breakfast', to: 'coffee' }],
  ['FS-1796310167465', { name: 'Bathtub Marmer Travertine', from: 'spa', to: 'bathtub' }],
  ['FS-1796310140347', { name: 'Butler Privat', from: 'minibar', to: 'butler' }],
])

// FE contract-ready shape for ERD FACILITIES (id, name, icon). ROOM_TYPE_FACILITIES
// mock uses tipeKamar.fasilitas names; pivot-ready mapping exported by tipeKamarService.getRoomTypeFacilityRelations().
function normalizeItem(item, index = 0) {
  const name = String(item?.name ?? '').trim()
  const id = String(item?.id ?? '').trim() || `FS-${String(index + 1).padStart(3, '0')}`
  const icon = String(item?.icon ?? '').trim() || 'sparkles'
  return { id, name, icon }
}

function hasValidSchema(data) {
  return Array.isArray(data)
}

function migrateDemoFacilityIcons(data) {
  if (storage.get(ICON_MIGRATION_KEY) === ICON_MIGRATION_VERSION) return data

  let changed = false
  const next = data.map((item) => {
    const migration = FACILITY_ICON_MIGRATIONS.get(item?.id)
    if (!migration || item.name !== migration.name || item.icon !== migration.from) return item
    changed = true
    return { ...item, icon: migration.to }
  })
  if (changed) writeData(next)
  storage.set(ICON_MIGRATION_KEY, ICON_MIGRATION_VERSION)
  return next
}

function readData() {
  let data = storage.get(STORAGE_KEY)
  if (!hasValidSchema(data)) {
    storage.set(STORAGE_KEY, SEED_DATA)
    data = SEED_DATA
  }

  data = migrateDemoFacilityIcons(data)

  const seenIds = new Set()
  const seenNames = new Set()
  const next = []
  data.forEach((item, index) => {
    const normalized = normalizeItem(item, index)
    if (!normalized.name) return
    const nameKey = normalized.name.toLowerCase()
    if (seenNames.has(nameKey)) return
    let id = normalized.id
    while (seenIds.has(id)) id = `FS-${Date.now()}-${next.length}`
    seenIds.add(id)
    seenNames.add(nameKey)
    next.push({ ...normalized, id })
  })

  // An empty stored list is intentional; recover seeds only if stored entries were unusable.
  const result = data.length > 0 && next.length === 0 ? SEED_DATA : next
  if (JSON.stringify(result) !== JSON.stringify(data)) {
    writeData(result)
  }
  return result
}

function writeData(data) {
  storage.set(STORAGE_KEY, data)
}

function isDuplicateName(name, excludeId) {
  const normalized = String(name).trim().toLowerCase()
  return readData().some((item) => item.name.toLowerCase() === normalized && item.id !== excludeId)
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
