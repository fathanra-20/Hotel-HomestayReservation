import { apiRequest, toNumericId } from './apiClient'
import { listTipeKamar } from './tipeKamarService'

export const KAMAR_STATUS_OPTIONS = [
  { value: 'Aktif', label: 'Aktif' },
  { value: 'Maintenance', label: 'Maintenance' },
]

let kamarCache = []

function mapItem(item = {}) {
  const roomId = item.room_id ?? item.id
  return {
    ...item,
    id: item.id ?? `KM-${roomId}`,
    room_id: roomId,
    name: item.name ?? `Kamar ${item.nomorKamar ?? item.room_number ?? ''}`.trim(),
    nomorKamar: String(item.nomorKamar ?? item.room_number ?? ''),
    room_number: String(item.room_number ?? item.nomorKamar ?? ''),
    room_type_id: item.room_type_id ?? item.room_type?.room_type_id ?? null,
    tipeKamar: item.tipeKamar ?? item.room_type?.name ?? item.room_type_name ?? '',
    hargaPermalam: Number(item.hargaPermalam ?? item.price_per_night ?? item.room_type?.price ?? 0),
    status: String(item.status ?? 'Aktif'),
    foto: item.foto ?? item.image ?? '',
    image: item.image ?? item.foto ?? '',
    reservasiAktif: Boolean(item.reservasiAktif),
  }
}

function resolveRoomTypeId(payload) {
  if (payload.room_type_id) return Number(payload.room_type_id)
  const type = listTipeKamar().find(
    (item) => item.tipeKamar === payload.tipeKamar || item.name === payload.tipeKamar
  )
  return type ? Number(type.room_type_id) : null
}

function buildPayload(payload = {}) {
  return {
    room_type_id: resolveRoomTypeId(payload),
    room_number: String(payload.nomorKamar ?? payload.room_number ?? '').trim(),
    name: payload.name ?? '',
    status: payload.status ?? 'Aktif',
    image: payload.foto ?? payload.image ?? '',
  }
}

export async function refreshKamar() {
  const response = await apiRequest('/rooms')
  kamarCache = (response?.data ?? []).map(mapItem)
  return kamarCache
}

export function listKamar() {
  return kamarCache
}

export function syncKamarReservationState() {
  return kamarCache
}

export async function createKamar(payload) {
  const response = await apiRequest('/rooms', { method: 'POST', body: buildPayload(payload) })
  await refreshKamar()
  return mapItem(response?.data)
}

export async function updateKamar(id, payload) {
  const response = await apiRequest(`/rooms/${toNumericId(id)}`, {
    method: 'PUT',
    body: buildPayload(payload),
  })
  await refreshKamar()
  return mapItem(response?.data)
}

export async function deleteKamar(id) {
  await apiRequest(`/rooms/${toNumericId(id)}`, { method: 'DELETE' })
  return refreshKamar()
}
