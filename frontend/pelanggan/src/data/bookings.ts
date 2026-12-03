import type { Reservation, Payment, ReservationStatusLog } from '../types';

export interface BookingRecord {
  reservation: Reservation;
  payment: Payment;
  room_type_id: number;
  room_type_name: string;
  room_category: string;
  room_number: string;
  room_image: string;
  location_note: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  preferences: string[];
  voucher_code?: string;
  discount_amount?: number;
  refund_note?: string;
  status_logs: ReservationStatusLog[];
}

export const INITIAL_BOOKINGS: BookingRecord[] = [
  {
    reservation: {
      reservation_id: 92410,
      booking_code: '#RI-092410',
      user_id: 1,
      room_id: 101,
      check_in: '2026-12-14',
      check_out: '2026-12-17',
      total_nights: 3,
      guest_count: 2,
      price_per_night: 2450000,
      total_price: 7350000,
      status: 'confirmed',
      payment_deadline: '2026-12-02T22:00:00Z',
      created_at: '2026-12-02T10:15:00Z',
      updated_at: '2026-12-02T10:20:00Z',
    },
    payment: {
      payment_id: 501,
      payment_code: 'PAY-RI-092410',
      reservation_id: 92410,
      method: 'Virtual Account BCA',
      amount: 7350000,
      status: 'paid',
      paid_at: '2026-12-02T10:20:00Z',
      created_at: '2026-12-02T10:15:00Z',
      updated_at: '2026-12-02T10:20:00Z',
    },
    room_type_id: 1,
    room_type_name: 'Rise Executive Garden Villa & Sanctuary',
    room_category: 'Private Sanctuary Villa',
    room_number: 'SV-101',
    room_image:
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
    location_note: 'Sayap Barat Resor, Taman Tropis & Kolam Refleksi Privat, Ubud, Bali',
    guest_name: 'Aditya Pratama',
    guest_email: 'aditya.pratama@gmail.com',
    guest_phone: '+62 812-8890-4122',
    preferences: ['Kamar Bebas Asap Rokok', 'Check-in Fleksibel & Welcome Drink'],
    status_logs: [
      {
        log_id: 1,
        reservation_id: 92410,
        old_status: 'pending',
        new_status: 'confirmed',
        changed_by: 1,
        changed_at: '2026-12-02T10:20:00Z',
      },
    ],
  },
  {
    reservation: {
      reservation_id: 901124,
      booking_code: '#RI-901124',
      user_id: 1,
      room_id: 201,
      check_in: '2026-12-20',
      check_out: '2026-12-22',
      total_nights: 2,
      guest_count: 2,
      price_per_night: 1980000,
      total_price: 3960000,
      status: 'pending',
      payment_deadline: '2026-12-02T22:45:00Z',
      created_at: '2026-12-02T21:45:00Z',
      updated_at: '2026-12-02T21:45:00Z',
    },
    payment: {
      payment_id: 502,
      payment_code: 'PAY-RI-901124',
      reservation_id: 901124,
      method: 'Mandiri Bill / QRIS',
      amount: 3960000,
      status: 'pending',
      created_at: '2026-12-02T21:45:00Z',
      updated_at: '2026-12-02T21:45:00Z',
    },
    room_type_id: 2,
    room_type_name: 'Rise Deluxe Ocean Horizon Suite',
    room_category: 'Oceanfront Horizon Suite',
    room_number: 'OH-201',
    room_image:
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=900&q=80',
    location_note: 'Teras Pesisir Pantai Privat, Pemandangan Samudra Lepas, Sayan Cliffside',
    guest_name: 'Aditya Pratama',
    guest_email: 'aditya.pratama@gmail.com',
    guest_phone: '+62 812-8890-4122',
    preferences: ['Aromaterapi Lilin Lavender & Cendana'],
    status_logs: [],
  },
  {
    reservation: {
      reservation_id: 771920,
      booking_code: '#RI-771920',
      user_id: 1,
      room_id: 401,
      check_in: '2026-11-10',
      check_out: '2026-11-12',
      total_nights: 2,
      guest_count: 2,
      price_per_night: 1450000,
      total_price: 2900000,
      status: 'completed',
      payment_deadline: '2026-11-08T12:00:00Z',
      created_at: '2026-11-08T11:00:00Z',
      updated_at: '2026-11-12T12:05:00Z',
    },
    payment: {
      payment_id: 503,
      payment_code: 'PAY-RI-771920',
      reservation_id: 771920,
      method: 'Bayar di Resepsionis',
      amount: 2900000,
      status: 'paid',
      paid_at: '2026-11-10T14:10:00Z',
      created_at: '2026-11-08T11:00:00Z',
      updated_at: '2026-11-10T14:10:00Z',
    },
    room_type_id: 4,
    room_type_name: 'Rise Heritage Courtyard Suite',
    room_category: 'Heritage Courtyard Suite',
    room_number: 'HC-401',
    room_image:
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=80',
    location_note: 'Pelataran Tengah Arsitektur Travertine & Kolam Suci, Ubud',
    guest_name: 'Aditya Pratama',
    guest_email: 'aditya.pratama@gmail.com',
    guest_phone: '+62 812-8890-4122',
    preferences: ['Herbal Spa & Yoga (Paket Peremajaan Jiwa)'],
    status_logs: [],
  },
  {
    reservation: {
      reservation_id: 684109,
      booking_code: '#RI-684109',
      user_id: 1,
      room_id: 301,
      check_in: '2026-10-15',
      check_out: '2026-10-16',
      total_nights: 1,
      guest_count: 2,
      price_per_night: 3850000,
      total_price: 3850000,
      status: 'cancelled',
      payment_deadline: '2026-10-08T14:00:00Z',
      created_at: '2026-10-07T09:00:00Z',
      updated_at: '2026-10-08T16:00:00Z',
    },
    payment: {
      payment_id: 504,
      payment_code: 'PAY-RI-684109',
      reservation_id: 684109,
      method: 'Kartu Kredit Visa',
      amount: 3850000,
      status: 'refunded',
      paid_at: '2026-10-07T09:05:00Z',
      created_at: '2026-10-07T09:00:00Z',
      updated_at: '2026-10-08T16:00:00Z',
    },
    room_type_id: 3,
    room_type_name: 'Rise Royal Overwater Pool Villa',
    room_category: 'Royal Overwater Pool Villa',
    room_number: 'RP-301',
    room_image:
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=80',
    location_note: 'Semenanjung Air Eksklusif, Panorama Cakrawala Matahari Terbit',
    guest_name: 'Aditya Pratama',
    guest_email: 'aditya.pratama@gmail.com',
    guest_phone: '+62 812-8890-4122',
    preferences: [],
    refund_note:
      'Dana 100% tanpa potongan telah dikembalikan ke rekening asal Anda (Ref ID: #RF-99120).',
    status_logs: [],
  },
];
