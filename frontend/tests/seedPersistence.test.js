import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { after, beforeEach, test } from 'node:test'
import { createServer } from 'vite'

const values = new Map()

Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem(key) {
      return values.has(key) ? values.get(key) : null
    },
    setItem(key, value) {
      values.set(key, String(value))
    },
    removeItem(key) {
      values.delete(key)
    },
    clear() {
      values.clear()
    },
  },
})

const vite = await createServer({
  configFile: false,
  root: process.cwd(),
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
})
const { DEMO_FACILITIES, DEMO_ROOMS, DEMO_ROOM_TYPES } = await vite.ssrLoadModule('/src/pengelola/mock/demoMasterData.js')
const { FACILITY_ICONS, GenericFacilityIcon, getFacilityIcon } = await vite.ssrLoadModule('/src/pengelola/constants/facilityIcons.js')
const { deleteTipeKamar, listTipeKamar } = await vite.ssrLoadModule('/src/pengelola/services/tipeKamarService.js')
const { deleteFasilitas, listFasilitas, updateFasilitas } = await vite.ssrLoadModule('/src/pengelola/services/fasilitasService.js')
const { listKamar } = await vite.ssrLoadModule('/src/pengelola/services/kamarService.js')
const { listReservasi } = await vite.ssrLoadModule('/src/pengelola/services/reservasiService.js')
const { listPembayaran } = await vite.ssrLoadModule('/src/pengelola/services/pembayaranService.js')

after(async () => {
  await vite.close()
})

beforeEach(() => {
  localStorage.clear()
})

test('initializes the exact RISE master snapshot and public image assets', () => {
  const roomTypes = listTipeKamar()
  const rooms = listKamar()
  const facilities = listFasilitas()

  assert.deepEqual(roomTypes.map(({ id, tipeKamar, jumlahKamar, hargaPermalam, capacity, description, fasilitas, image }) => ({
    id,
    tipeKamar,
    jumlahKamar,
    hargaPermalam,
    capacity,
    description,
    fasilitas,
    image,
  })), DEMO_ROOM_TYPES)
  assert.deepEqual(rooms, DEMO_ROOMS)
  assert.deepEqual(facilities.map(({ id, name, icon }) => ({ id, name, icon })), DEMO_FACILITIES)

  const imagePaths = [
    ...roomTypes.map((roomType) => roomType.image),
    ...rooms.map((room) => room.foto),
  ]
  imagePaths.forEach((imagePath) => {
    assert.ok(existsSync(resolve(process.cwd(), 'public', imagePath.slice(1))), `Missing image ${imagePath}`)
  })
})

test('offers dedicated icons for facilities with matching names', () => {
  const iconKeys = new Set(FACILITY_ICONS.map(({ key }) => key))

  assert.ok(iconKeys.has('ocean-view'))
  assert.ok(iconKeys.has('audio'))
  assert.ok(iconKeys.has('coffee'))
  assert.ok(iconKeys.has('bathtub'))
  assert.ok(iconKeys.has('butler'))
  assert.deepEqual(
    DEMO_FACILITIES.map(({ name, icon }) => [name, icon]),
    [
      ['Private Pool', 'pool'],
      ['Ocean View', 'ocean-view'],
      ['Wi-Fi', 'wifi'],
      ['Audio Ambient', 'audio'],
      ['Espresso & Tea', 'coffee'],
      ['Sarapan Artisanal', 'breakfast'],
      ['Bathtub Marmer Travertine', 'bathtub'],
      ['Butler Privat', 'butler'],
      ['Kolam Refleksi Privat', 'pool'],
    ],
  )
})

test('hides the requested icon choices and uses a food icon for breakfast', () => {
  const iconKeys = new Set(FACILITY_ICONS.map(({ key }) => key))

  ;['ac', 'tv', 'water-heater', 'balcony', 'minibar', 'parking', 'laundry', 'elevator', 'pet', 'safe']
    .forEach((key) => assert.equal(iconKeys.has(key), false))

  const breakfastIcon = FACILITY_ICONS.find(({ key }) => key === 'breakfast')
  assert.equal(breakfastIcon.label, 'Sarapan')
  assert.equal(getFacilityIcon('breakfast'), breakfastIcon.Icon)
  assert.equal(getFacilityIcon('tv'), GenericFacilityIcon)
})

test('migrates only matching legacy facility icons once', () => {
  const previousIcons = new Map([
    ['FS-1796310964220', 'pool'],
    ['FS-1796310220159', 'tv'],
    ['FS-1796310204894', 'breakfast'],
    ['FS-1796310167465', 'spa'],
    ['FS-1796310140347', 'minibar'],
  ])
  const oldFacilities = DEMO_FACILITIES.map((facility) => ({
    ...facility,
    icon: previousIcons.get(facility.id) ?? facility.icon,
  }))
  localStorage.setItem('hw:fasilitas', JSON.stringify(oldFacilities))

  listFasilitas()

  const migrated = JSON.parse(localStorage.getItem('hw:fasilitas'))
  assert.deepEqual(migrated, DEMO_FACILITIES)
  assert.equal(JSON.parse(localStorage.getItem('hw:fasilitasIconDemoVersion')), 'rise-facility-icons-v1')

  const customized = migrated.map((facility) =>
    facility.id === 'FS-1796310964220' ? { ...facility, icon: 'balcony' } : facility
  )
  localStorage.setItem('hw:fasilitas', JSON.stringify(customized))
  listFasilitas()

  assert.equal(
    JSON.parse(localStorage.getItem('hw:fasilitas')).find((facility) => facility.id === 'FS-1796310964220').icon,
    'balcony',
  )
})

test('leaves stored facility values unchanged when the ID, name, or previous icon differs', () => {
  const customFacilities = [
    { id: 'FS-LOCAL', name: 'Ocean View', icon: 'pool' },
    { id: 'FS-1796310964220', name: 'Ocean View (custom)', icon: 'pool' },
    { id: 'FS-1796310220159', name: 'Audio Ambient', icon: 'speaker' },
  ]
  localStorage.setItem('hw:fasilitas', JSON.stringify(customFacilities))

  listFasilitas()

  assert.deepEqual(JSON.parse(localStorage.getItem('hw:fasilitas')), customFacilities)
})

test('keeps a deleted room type deleted after facility operations read room types', () => {
  const roomTypeId = listTipeKamar()[0].id
  const facility = listFasilitas()[0]
  deleteTipeKamar(roomTypeId)

  updateFasilitas(facility.id, { name: 'Renamed Facility', icon: facility.icon })

  assert.equal(listTipeKamar().some((type) => type.id === roomTypeId), false)
})

test('keeps the facility list empty after its final item is deleted', () => {
  const facilities = listFasilitas()
  facilities.forEach((facility) => deleteFasilitas(facility.id))

  assert.deepEqual(listFasilitas(), [])
})

test('initializes 17 fictitious customer reservations and 15 paid/pending payments', () => {
  const reservations = listReservasi()
  const payments = listPembayaran()

  assert.equal(reservations.length, 17)
  assert.equal(new Set(reservations.map((item) => item.user_email)).size, 10)
  assert.equal(payments.length, 15)
  assert.ok(payments.every((payment) => ['paid', 'pending'].includes(payment.status)))
  assert.ok(payments.every((payment) => payment.payment_code === `PAY-${payment.booking_code.slice(3)}`))
  assert.equal(reservations.filter((item) => item.status === 'cancelled').every((item) => item.payment === null), true)
  assert.ok(reservations.every((item) => item.total_price === item.total_nights * item.price_per_night))
})

test('matches reservations to real rooms, type prices, capacities, photos, and non-overlapping active schedules', () => {
  const roomsByNumber = new Map(DEMO_ROOMS.map((room) => [room.nomorKamar, room]))
  const typesById = new Map(DEMO_ROOM_TYPES.map((roomType) => [roomType.id, roomType]))
  const reservations = listReservasi()

  reservations.forEach((reservation) => {
    const room = roomsByNumber.get(reservation.room_number)
    const roomType = typesById.get(room?.room_type_id)

    assert.ok(room)
    assert.ok(roomType)
    assert.equal(reservation.room_id, room.id)
    assert.equal(reservation.room_type_id, roomType.id)
    assert.equal(reservation.room_type_name, roomType.tipeKamar)
    assert.equal(reservation.price_per_night, roomType.hargaPermalam)
    assert.equal(reservation.room_image, room.foto)
    assert.ok(reservation.guest_count <= roomType.capacity)
  })

  const active = reservations
    .filter((reservation) => ['pending', 'confirmed', 'checked_in'].includes(reservation.status))
    .sort((left, right) =>
      left.room_number.localeCompare(right.room_number) || left.check_in.localeCompare(right.check_in)
    )
  const activeRooms = [...new Set(active.map((reservation) => reservation.room_number))].sort()
  assert.deepEqual(activeRooms, ['HC-401', 'OH-201', 'OH-202', 'RP-301', 'SV-101', 'SV-102'])
  const activeRoomNumbers = new Set(activeRooms)
  listKamar().forEach((room) => {
    assert.equal(room.reservasiAktif, activeRoomNumbers.has(room.nomorKamar))
  })

  for (let index = 1; index < active.length; index += 1) {
    const previous = active[index - 1]
    const current = active[index]
    if (previous.room_number === current.room_number) {
      assert.ok(previous.check_out <= current.check_in)
    }
  }
})

test('creates status history for digital payments, cash, check-in/out, and cancellations', () => {
  const reservations = listReservasi()
  const byCode = new Map(reservations.map((item) => [item.booking_code, item]))

  const digital = byCode.get('RH-261112-001').status_logs
  assert.equal(digital[0].old_status, null)
  assert.equal(digital[0].new_status, 'confirmed')
  assert.equal(digital[0].changed_by, 'Sistem')
  assert.equal(digital[0].changed_at, '2026-11-12T10:20:00+07:00')
  assert.equal(digital.length, 3)

  const cash = byCode.get('RH-261201-011').status_logs[0]
  assert.equal(cash.old_status, 'pending')
  assert.equal(cash.new_status, 'confirmed')
  assert.equal(cash.changed_by, 'Admin')

  const cancelled = byCode.get('RH-261125-006').status_logs
  assert.equal(cancelled.length, 1)
  assert.equal(cancelled[0].old_status, 'pending')
  assert.equal(cancelled[0].new_status, 'cancelled')
  assert.equal(cancelled[0].changed_by, 'Admin')
  assert.equal(cancelled[0].changed_at, '2026-11-26T08:06:00+07:00')
})

test('replaces reservation data once without writing existing room, type, or facility storage', () => {
  const preservedStores = {
    'hw:kamar': JSON.stringify([{ id: 'KM-LOCAL', nomorKamar: '901', status: 'Aktif', reservasiAktif: true }]),
    'hw:tipeKamar': JSON.stringify([{ id: 'TK-LOCAL', tipeKamar: 'Local Type', jumlahKamar: 1, hargaPermalam: 1, fasilitas: [] }]),
    'hw:fasilitas': JSON.stringify([{ id: 'FS-LOCAL', name: 'Local Facility', icon: 'sparkles' }]),
  }
  Object.entries(preservedStores).forEach(([key, value]) => localStorage.setItem(key, value))
  localStorage.setItem('hw:reservasiDemoVersion', 'rise-customer-demo-v1')
  localStorage.setItem('hw:reservasi', JSON.stringify([{ id: 'RSV-OLD', user_name: 'Old Demo Customer' }]))

  const reservations = listReservasi()

  assert.equal(reservations.length, 17)
  assert.equal(reservations.some((item) => item.id === 'RSV-OLD'), false)
  assert.equal(JSON.parse(localStorage.getItem('hw:reservasiDemoVersion')), 'rise-customer-demo-v2')
  Object.entries(preservedStores).forEach(([key, value]) => {
    assert.equal(localStorage.getItem(key), value)
  })

  const storedReservations = JSON.parse(localStorage.getItem('hw:reservasi'))
  const editedReservation = storedReservations[0]
  editedReservation.user_name = 'Demo Edit Persisted'
  localStorage.setItem('hw:reservasi', JSON.stringify(storedReservations))

  assert.equal(listReservasi().find((item) => item.id === editedReservation.id).user_name, 'Demo Edit Persisted')
})
