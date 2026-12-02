export const ROLES = {
  PENGELOLA: 'pengelola',
  PELANGGAN: 'pelanggan',
}

// Data Dashboard mengikuti frame Figma node 25:2 (statis, TODO: wiring ke mockApi).
export const DASHBOARD_ACTIVE_NAV = 'dashboard'

export const DASHBOARD_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
  { id: 'tipe-kamar', label: 'Kelola Tipe Kamar', icon: 'layers' },
  { id: 'kamar', label: 'Kelola Kamar', icon: 'bed' },
  { id: 'fasilitas', label: 'Kelola Fasilitas', icon: 'facility' },
  { id: 'reservasi', label: 'Kelola Reservasi', icon: 'calendar' },
  { id: 'pembayaran', label: 'Data Pembayaran', icon: 'wallet' },
  { id: 'ketersediaan', label: 'Ketersediaan Kamar', icon: 'calendar' },
]

export const DASHBOARD_STATS = [
  {
    id: 'reservasi',
    label: 'Reservasi Hari Ini',
    value: '12',
    hint: '3 tamu check-in hari ini',
    align: 'center',
  },
  {
    id: 'kamar',
    label: 'Kamar Tersedia',
    value: '18 / 40',
    hint: '20 terisi · 2 perawatan',
    align: 'center',
  },
  {
    id: 'menunggu',
    label: 'Menunggu Pembayaran',
    value: '5',
    hint: 'Perlu dipantau',
    hintTone: 'warning',
    align: 'center',
    to: '/admin/reservasi?status=pending',
  },
  {
    id: 'pembayaran',
    label: 'Pembayaran Hari Ini',
    value: 'Rp 8.450.000',
    hint: '',
    align: 'center',
    valueClassName: 'text-[clamp(18px,4vw,25px)] leading-[1.25]',
  },
]

export const QUICK_ACCESS = [
  { id: 'tipe-kamar', title: 'Tipe Kamar', description: 'Kategori & Tarif', icon: 'layers', align: 'center' },
  { id: 'kamar', title: 'Kamar', description: 'Unit & Status Kamar', icon: 'bed', align: 'center' },
  { id: 'fasilitas', title: 'Fasilitas', description: 'Layanan Properti', icon: 'facility', align: 'center' },
  { id: 'reservasi', title: 'Reservasi', description: 'Cari & Ubah Status', icon: 'calendar', align: 'center' },
  { id: 'pembayaran', title: 'Pembayaran', description: 'Lihat Data Simulasi', icon: 'wallet', align: 'center' },
  { id: 'ketersediaan', title: 'Ketersediaan', description: 'Kalender Kamar', icon: 'calendar', align: 'center' },
]

export const RECENT_RESERVATIONS = [
  { id: 'RH-261201-012', customer: 'Nadia Putri', room: 'Deluxe · 201', checkIn: '02 Des 2026', status: 'confirmed' },
  { id: 'RH-261201-011', customer: 'Rizky Pratama', room: 'Superior · 105', checkIn: '03 Des 2026', status: 'pending' },
  { id: 'RH-261201-010', customer: 'Ayu Lestari', room: 'Suite · 301', checkIn: '01 Des 2026', status: 'checkin' },
  { id: 'RH-261201-009', customer: 'Bima Saputra', room: 'Deluxe · 203', checkIn: '04 Des 2026', status: 'cancelled' },
]

export const ROOM_SUMMARY = {
  occupancy: '50%',
  caption: '20 dari 40 kamar terisi',
  segments: [
    { id: 'terisi', label: 'Terisi', count: '20 Kamar', tone: 'brand', flex: 50 },
    { id: 'tersedia', label: 'Tersedia', count: '18 Kamar', tone: 'available', flex: 45 },
    { id: 'perawatan', label: 'Dalam Perawatan', count: '2 Kamar', tone: 'warning', flex: 5 },
  ],
}
