import { apiRequest } from './apiClient'
import { todayYmd } from '../utils/formatDate'

export async function listRoomTypes() {
  const response = await apiRequest('/room-types')
  return (response?.data ?? []).map((type) => ({
    id: type.id ?? `TK-${type.room_type_id}`,
    name: type.tipeKamar ?? type.name,
    room_type_id: type.id ?? `TK-${type.room_type_id}`,
    room_type_name: type.tipeKamar ?? type.name,
  }))
}

export async function getAvailability({ startDate, days = 7, roomTypeId }) {
  const params = new URLSearchParams({
    start: startDate || todayYmd(),
    days: String(Math.max(1, Math.floor(Number(days) || 7))),
  })
  if (roomTypeId && roomTypeId !== 'all') {
    params.set('room_type_id', roomTypeId)
  }

  const response = await apiRequest(`/availability?${params.toString()}`)
  const data = response?.data ?? { rooms: [], reservations: [] }

  return {
    rooms: Array.isArray(data.rooms) ? data.rooms : [],
    reservations: Array.isArray(data.reservations) ? data.reservations : [],
  }
}
