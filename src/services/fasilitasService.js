import { storage } from './storage'
import { DEMO_FACILITIES } from '../mock/demoMasterData'
import {
  listRoomTypes,
  removeFacilityFromRoomTypes,
  renameFacilityInRoomTypes,
  setRoomTypeFacilityUsage,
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

function withRoomTypes(item, roomTypes) {
  const relatedRoomTypes = roomTypes
    .filter((type) => type.fasilitas.includes(item.name))
    .map((type) => ({ id: type.id, name: type.tipeKamar }))

  return {
    ...item,
    room_types: relatedRoomTypes,
    room_types_count: relatedRoomTypes.length,
  }
}

export function listFacilities() {
  const roomTypes = listRoomTypes()
  return readData().map((item) => withRoomTypes(item, roomTypes))
}

export function createFacility(payload) {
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

  return withRoomTypes(item, listRoomTypes())
}

export function updateFacility(id, payload) {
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
    renameFacilityInRoomTypes(existing.name, name)
  }

  const next = data.map((item) =>
    item.id === id
      ? { ...item, name, icon: payload.icon }
      : item
  )

  writeData(next)

  return withRoomTypes(next.find((item) => item.id === id), listRoomTypes())
}

export function updateFacilityUsage(id, roomTypeIds) {
  const data = readData()
  const existing = data.find((entry) => entry.id === id)

  if (!existing) {
    throw new Error('Fasilitas tidak ditemukan.')
  }

  setRoomTypeFacilityUsage(existing.name, roomTypeIds)

  return withRoomTypes(existing, listRoomTypes())
}

export function deleteFacility(id) {
  const data = readData()
  const item = data.find((entry) => entry.id === id)

  if (!item) return data

  removeFacilityFromRoomTypes(item.name)

  const next = data.filter((entry) => entry.id !== id)
  writeData(next)

  return next
}