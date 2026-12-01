import { storage } from './storage'
import { listTipeKamar } from './tipeKamarService'

const STORAGE_KEY = 'kamar'

const SEED_DATA = [
  { id: 'KM-001', nomorKamar: '101', tipeKamar: 'Deluxe', hargaPermalam: 750000, status: 'Aktif', foto: '', reservasiAktif: false },
  { id: 'KM-002', nomorKamar: '102', tipeKamar: 'Deluxe', hargaPermalam: 750000, status: 'Maintenance', foto: '', reservasiAktif: false },
  { id: 'KM-003', nomorKamar: '105', tipeKamar: 'Superior', hargaPermalam: 550000, status: 'Aktif', foto: '', reservasiAktif: true },
  { id: 'KM-004', nomorKamar: '201', tipeKamar: 'Suite', hargaPermalam: 1200000, status: 'Aktif', foto: '', reservasiAktif: false },
  { id: 'KM-005', nomorKamar: '203', tipeKamar: 'Deluxe', hargaPermalam: 750000, status: 'Aktif', foto: '', reservasiAktif: true },
  { id: 'KM-006', nomorKamar: '301', tipeKamar: 'Suite', hargaPermalam: 1200000, status: 'Maintenance', foto: '', reservasiAktif: false },
  { id: 'KM-007', nomorKamar: '106', tipeKamar: 'Superior', hargaPermalam: 550000, status: 'Aktif', foto: '', reservasiAktif: false },
  { id: 'KM-008', nomorKamar: '107', tipeKamar: 'Regular', hargaPermalam: 400000, status: 'Aktif', foto: '', reservasiAktif: false },
]

export const KAMAR_STATUS_OPTIONS = ['Aktif', 'Maintenance']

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
  return data
}

function writeData(data) {
  storage.set(STORAGE_KEY, data)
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
  if (isDuplicateNomor(payload.nomorKamar)) {
    throw new Error('Nomor kamar sudah digunakan.')
  }
  const data = readData()
  const item = {
    id: `KM-${Date.now()}`,
    nomorKamar: payload.nomorKamar.trim(),
    tipeKamar: payload.tipeKamar,
    hargaPermalam: Number(payload.hargaPermalam),
    status: payload.status,
    foto: payload.foto ?? '',
    reservasiAktif: false,
  }
  const next = [item, ...data]
  writeData(next)
  return item
}

export function updateKamar(id, payload) {
  if (isDuplicateNomor(payload.nomorKamar, id)) {
    throw new Error('Nomor kamar sudah digunakan.')
  }
  const data = readData()
  const next = data.map((item) =>
    item.id === id
      ? {
          ...item,
          nomorKamar: payload.nomorKamar.trim(),
          tipeKamar: payload.tipeKamar,
          hargaPermalam: Number(payload.hargaPermalam),
          status: payload.status,
          foto: payload.foto ?? item.foto,
        }
      : item
  )
  writeData(next)
  return next.find((item) => item.id === id)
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