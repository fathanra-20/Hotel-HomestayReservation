export type UserRole = 'customer' | 'admin' | 'receptionist';

export interface User {
  user_id: number;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  created_at: string;
  updated_at: string;
}

export interface Facility {
  facility_id: number;
  name: string;
  icon: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface RoomTypeFacility {
  room_type_facility_id: number;
  room_type_id: number;
  facility_id: number;
}

export type RoomUnitStatus = 'available' | 'occupied' | 'maintenance';

export interface RoomUnit {
  room_id: number;
  room_type_id: number;
  room_number: string;
  name: string;
  status: RoomUnitStatus;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: number;
  author: string;
  initials: string;
  origin: string;
  stay_duration: string;
  rating: number;
  comment: string;
  date_label: string;
  room_name?: string;
}

export interface RoomType {
  room_type_id: number;
  name: string;
  description: string;
  price: number;
  capacity: number;
  image: string;
  created_at: string;
  updated_at: string;

  // Extended UI metadata for customer-facing views
  slug: string;
  category: 'Private Villa' | 'Oceanfront Suite' | 'Royal Penthouse' | 'Deluxe Suite';
  wing: string;
  tagline: string;
  story_title: string;
  story_paragraphs: string[];
  area_sqm: number;
  bed_type: string;
  smoking_policy: string;
  location_note: string;
  badge_label?: string;
  highlight_tag?: string;
  rating: number;
  review_count: number;
  gallery: { url: string; caption: string }[];
  facilities: Facility[];
  rooms: RoomUnit[];
  reviews: Review[];
  sub_ratings: { label: string; score: number }[];
}


export interface Voucher {
  voucher_id: number;
  code: string;
  name: string;
  description: string;
  discount_type: 'fixed' | 'percent';
  discount_value: number;
  max_discount?: number | null;
  min_transaction: number;
  starts_at?: string | null;
  expires_at?: string | null;
  quota?: number | null;
  used_count: number;
  remaining_quota?: number | null;
  is_active: boolean;
  terms: string;
  eligible?: boolean;
  reason?: string | null;
}

export type ReservationStatus =
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'completed'
  | 'cancelled';

export interface Reservation {
  reservation_id: number;
  booking_code: string;
  user_id: number;
  room_id: number;
  check_in: string;
  check_out: string;
  total_nights: number;
  guest_count: number;
  price_per_night: number;
  total_price: number;
  status: ReservationStatus;
  payment_deadline: string;
  created_at: string;
  updated_at: string;
}

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'cancelled' | 'expired' | 'refunded';

export interface Payment {
  payment_id: number;
  payment_code: string;
  reservation_id: number;
  method: string;
  amount: number;
  status: PaymentStatus;
  paid_at?: string;
  created_at: string;
  updated_at: string;
}

export interface ReservationStatusLog {
  log_id: number;
  reservation_id: number;
  old_status: string;
  new_status: string;
  changed_by: number;
  changed_at: string;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
}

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
