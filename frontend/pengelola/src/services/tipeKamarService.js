import { apiRequest, toNumericId } from './apiClient'

let tipeKamarCache = []

function mapItem(item = {}) {
  const roomTypeId = item.room_type_id ?? item.id
  const fasilitas = Array.isArray(item.fasilitas)
    ? item.fasilitas
    : Array.isArray(item.facilities)
      ? item.facilities.map((facility) => facility.name)
      : []

  return {
    ...item,
    id: item.id ?? `TK-${roomTypeId}`,
    room_type_id: roomTypeId,
    tipeKamar: item.tipeKamar ?? item.name ?? '',
    name: item.name ?? item.tipeKamar ?? '',
    description: item.description ?? '',
    hargaPermalam: Number(item.hargaPermalam ?? item.price ?? item.price_per_night ?? 0),
    price_per_night: Number(item.price_per_night ?? item.price ?? item.hargaPermalam ?? 0),
    capacity: Number(item.capacity ?? 1),
    image: item.image ?? '',
    jumlahKamar: Number(item.jumlahKamar ?? 0),
    fasilitas,
    facilities: Array.isArray(item.facilities) ? item.facilities : [],
  }
}

function buildPayload(payload = {}) {
  return {
    name: String(payload.tipeKamar ?? payload.name ?? '').trim(),
    description: payload.description ?? '',
    price: Number(payload.hargaPermalam ?? payload.price ?? 0),
    capacity: Number(payload.capacity ?? 1),
    image: payload.image ?? '',
    facilities: payload.fasilitas ?? payload.facilities ?? [],
  }
}

export async function refreshTipeKamar() {
  const response = await apiRequest('/room-types')
  tipeKamarCache = (response?.data ?? []).map(mapItem)
  return tipeKamarCache
}

export function listTipeKamar() {
  return tipeKamarCache
}

export async function createTipeKamar(payload) {
  const response = await apiRequest('/room-types', { method: 'POST', body: buildPayload(payload) })
  await refreshTipeKamar()
  return mapItem(response?.data)
}

export async function updateTipeKamar(id, payload) {
  const response = await apiRequest(`/room-types/${toNumericId(id)}`, {
    method: 'PUT',
    body: buildPayload(payload),
  })
  await refreshTipeKamar()
  return mapItem(response?.data)
}

export async function deleteTipeKamar(id) {
  await apiRequest(`/room-types/${toNumericId(id)}`, { method: 'DELETE' })
  return refreshTipeKamar()
}

export async function getRoomTypeFacilityRelations() {
  const types = await refreshTipeKamar()
  const facilitiesResponse = await apiRequest('/facilities')
  const facilities = facilitiesResponse?.data ?? []
  const byName = new Map(facilities.map((facility) => [String(facility.name).toLowerCase(), facility.facility_id]))

  return types.flatMap((type) =>
    (type.fasilitas ?? [])
      .map((name) => ({
        room_type_id: type.room_type_id,
        facility_id: byName.get(String(name).toLowerCase()) ?? null,
        facility_name: name,
      }))
      .filter((relation) => relation.facility_id)
  )
}

export async function renameFasilitasInTipeKamar(oldName, newName) {
  const types = await refreshTipeKamar()
  for (const type of types) {
    if (!type.fasilitas.includes(oldName)) continue
    await apiRequest(`/room-types/${toNumericId(type.id)}`, {
      method: 'PUT',
      body: buildPayload({
        ...type,
        fasilitas: type.fasilitas.map((name) => (name === oldName ? newName : name)),
      }),
    })
  }
  return refreshTipeKamar()
}

export async function removeFasilitasFromTipeKamar(name) {
  const types = await refreshTipeKamar()
  for (const type of types) {
    if (!type.fasilitas.includes(name)) continue
    await apiRequest(`/room-types/${toNumericId(type.id)}`, {
      method: 'PUT',
      body: buildPayload({ ...type, fasilitas: type.fasilitas.filter((item) => item !== name) }),
    })
  }
  return refreshTipeKamar()
}

export async function setFasilitasUsage(name, tipeKamarIds) {
  const facilitiesResponse = await apiRequest('/facilities')
  const facility = (facilitiesResponse?.data ?? []).find(
    (item) => String(item.name).toLowerCase() === String(name).toLowerCase()
  )
  if (!facility) return refreshTipeKamar()
  await apiRequest(`/facilities/${toNumericId(facility.facility_id)}/usage`, {
    method: 'PUT',
    body: { room_type_ids: tipeKamarIds },
  })
  return refreshTipeKamar()
}
