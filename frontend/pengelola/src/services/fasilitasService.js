import { apiRequest, toNumericId } from './apiClient'

let fasilitasCache = []

function mapItem(item = {}) {
  const facilityId = item.facility_id ?? item.id
  const roomTypes = Array.isArray(item.room_types) ? item.room_types : []
  return {
    ...item,
    id: item.id ?? `FS-${facilityId}`,
    facility_id: facilityId,
    name: item.name ?? '',
    icon: item.icon ?? '',
    description: item.description ?? '',
    room_types: roomTypes,
    room_types_count: Number(item.room_types_count ?? roomTypes.length),
  }
}

export async function refreshFasilitas() {
  const response = await apiRequest('/facilities')
  fasilitasCache = (response?.data ?? []).map(mapItem)
  return fasilitasCache
}

export function listFasilitas() {
  return fasilitasCache
}

export async function createFasilitas(payload) {
  const response = await apiRequest('/facilities', {
    method: 'POST',
    body: { name: String(payload.name ?? '').trim(), icon: payload.icon ?? '' },
  })
  await refreshFasilitas()
  return mapItem(response?.data)
}

export async function updateFasilitas(id, payload) {
  const response = await apiRequest(`/facilities/${toNumericId(id)}`, {
    method: 'PUT',
    body: { name: String(payload.name ?? '').trim(), icon: payload.icon ?? '' },
  })
  await refreshFasilitas()
  return mapItem(response?.data)
}

export async function updateFasilitasUsage(id, tipeKamarIds) {
  await apiRequest(`/facilities/${toNumericId(id)}/usage`, {
    method: 'PUT',
    body: { room_type_ids: Array.isArray(tipeKamarIds) ? tipeKamarIds : [] },
  })
  return refreshFasilitas()
}

export async function deleteFasilitas(id) {
  await apiRequest(`/facilities/${toNumericId(id)}`, { method: 'DELETE' })
  return refreshFasilitas()
}
