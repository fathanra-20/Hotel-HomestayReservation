import { listKamar, syncKamarReservationState } from './kamarService'
import { listReservasi } from './reservasiService'
import { listTipeKamar } from './tipeKamarService'
import { addDays, todayYmd } from '../utils/formatDate'

const ACTIVE_RESERVATION_STATUSES = new Set(['pending', 'confirmed', 'checked_in'])

function roomTypeMap() {
  return listTipeKamar().reduce((map, type) => {
    map[type.tipeKamar] = type
    return map
  }, {})
}

function roomMatchesType(room, roomTypeId) {
  if (!roomTypeId || roomTypeId === 'all') return true
  if (room.room_type_id) return room.room_type_id === roomTypeId
  const type = roomTypeMap()[room.tipeKamar]
  return type?.id === roomTypeId || room.tipeKamar === roomTypeId
}

export function listRoomTypes() {
  return listTipeKamar().map((type) => ({
    id: type.id,
    name: type.tipeKamar,
    room_type_id: type.id,
    room_type_name: type.tipeKamar,
  }))
}

// GET /api/availability?start=&days=7&room_type_id=
export async function getAvailability({ startDate, days = 7, roomTypeId }) {
  const rangeStart = startDate || todayYmd()
  const safeDays = Math.max(1, Math.floor(Number(days) || 7))
  const rangeEndExclusive = addDays(rangeStart, safeDays)
  const types = roomTypeMap()
  const reservationData = listReservasi()
  syncKamarReservationState(reservationData)
  const allRooms = listKamar()

  const rooms = allRooms
    .filter((room) => roomMatchesType(room, roomTypeId))
    .map((room) => {
      const type = room.room_type_id ? listTipeKamar().find((t) => t.id === room.room_type_id) : types[room.tipeKamar]
      return {
        id: room.id,
        room_number: room.nomorKamar,
        room_type_name: type?.tipeKamar ?? room.tipeKamar,
        room_type_id: type?.id ?? room.room_type_id ?? null,
        status: room.status,
      }
    })
    .sort((a, b) => a.room_number.localeCompare(b.room_number, undefined, { numeric: true }))

  const roomByNumber = new Map(allRooms.map((room) => [room.nomorKamar, room]))
  const roomById = new Map(allRooms.map((room) => [room.id, room]))
  const maintenanceRoomIds = new Set(rooms.filter((room) => room.status === 'Maintenance').map((room) => room.id))
  const reservations = reservationData
    .filter((reservation) => ACTIVE_RESERVATION_STATUSES.has(reservation.status))
    .map((reservation) => {
      const room =
        (reservation.room_id ? roomById.get(reservation.room_id) : null) ??
        roomByNumber.get(String(reservation.room_number))
      if (!room || !roomMatchesType(room, roomTypeId)) return null
      if (maintenanceRoomIds.has(room.id)) return null

      return {
        id: reservation.id,
        room_id: room.id,
        booking_code: reservation.booking_code,
        user_name: reservation.user_name,
        check_in: reservation.check_in,
        check_out: reservation.check_out,
        status: reservation.status,
      }
    })
    .filter(Boolean)
    .filter((reservation) =>
      reservation.check_in < rangeEndExclusive &&
      reservation.check_out > rangeStart
    )
    .sort((a, b) => a.check_in.localeCompare(b.check_in))

  return { rooms, reservations }
}

// NOTE: aturan tumpang tindih dan pencegahan double booking sebenarnya di backend.
