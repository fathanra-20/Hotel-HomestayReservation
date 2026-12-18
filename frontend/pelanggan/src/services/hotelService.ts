import { apiRequest, toNumericId } from './api';
import type { CustomerPaymentState, SnapCheckoutIntent } from './midtransSnap';
import { paymentMethodLabel, paymentMethodToCode } from './paymentMethods';
import { normalizeSnapCheckoutIntent } from './snapClient';
export { paymentMethodLabel, paymentMethodToCode } from './paymentMethods';
import { ROOM_TYPES } from '../data/rooms';
import type { BookingRecord } from '../types';
import type {
  Payment,
  PaymentStatus,
  Reservation,
  ReservationStatus,
  ReservationStatusLog,
  User,
  UserRole,
  Voucher,
} from '../types';

interface ApiUser {
  user_id: number;
  name: string;
  email: string;
  role: string;
  phone?: string | null;
  created_at?: string;
  updated_at?: string;
}

interface ApiPayment {
  payment_id: number;
  payment_code: string;
  reservation_id: number;
  method: string;
  amount: number;
  status: PaymentStatus;
  paid_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ApiReservation {
  reservation_id: number;
  booking_code: string;
  user_id: number;
  user_name?: string;
  user_email?: string;
  user_phone?: string | null;
  room_id: number;
  room_type_id?: number;
  room_number?: string;
  room_type_name?: string;
  room_image?: string;
  check_in: string;
  check_out: string;
  total_nights: number;
  guest_count: number;
  price_per_night: number;
  total_price: number;
  voucher_code?: string | null;
  discount_amount?: number;
  status: ReservationStatus;
  payment_deadline?: string | null;
  created_at: string;
  updated_at: string;
  payment?: ApiPayment | null;
  status_logs?: (Omit<ReservationStatusLog, 'note'> & { note?: string })[];
}

interface AuthResponse {
  user: ApiUser;
  token: string;
}

function mapRole(role: string): UserRole {
  return role === 'pengelola' ? 'admin' : 'customer';
}

export function mapUser(raw: ApiUser): User {
  return {
    user_id: raw.user_id,
    name: raw.name,
    email: raw.email,
    role: mapRole(raw.role),
    phone: raw.phone ?? '',
    created_at: raw.created_at ?? '',
    updated_at: raw.updated_at ?? '',
  };
}

export async function loginRequest(email: string, password: string): Promise<{ user: User; role: string; token: string }> {
  const data = await apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  return { user: mapUser(data.user), role: data.user.role, token: data.token };
}

export async function registerRequest(payload: {
  name: string;
  email: string;
  phone?: string;
  password: string;
}): Promise<{ user: User; token: string }> {
  const data = await apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: payload,
  });
  return { user: mapUser(data.user), token: data.token };
}

export async function googleLoginRequest(credential: string): Promise<{ user: User; role: string; token: string }> {
  const data = await apiRequest<AuthResponse>('/auth/google', {
    method: 'POST',
    body: { credential },
  });
  return { user: mapUser(data.user), role: data.user.role, token: data.token };
}

export async function meRequest(): Promise<User> {
  const data = await apiRequest<{ user: ApiUser }>('/auth/me');
  return mapUser(data.user);
}

export async function logoutRequest(): Promise<void> {
  await apiRequest('/auth/logout', { method: 'POST' });
}

function findStaticRoom(roomNumber?: string) {
  if (!roomNumber) return null;
  for (const type of ROOM_TYPES) {
    const unit = type.rooms.find((room) => room.room_number === roomNumber);
    if (unit) return { type, unit };
  }
  return null;
}

export function toBookingRecord(raw: ApiReservation, user?: User | null): BookingRecord {
  const staticMatch = findStaticRoom(raw.room_number);
  const staticType = staticMatch?.type;
  const methodLabel = paymentMethodLabel(raw.payment?.method ?? 'transfer');
  const createdAt = raw.created_at || new Date().toISOString();
  const updatedAt = raw.updated_at || createdAt;

  const reservation: Reservation = {
    reservation_id: raw.reservation_id,
    booking_code: raw.booking_code,
    user_id: raw.user_id,
    room_id: raw.room_id,
    check_in: raw.check_in,
    check_out: raw.check_out,
    total_nights: raw.total_nights,
    guest_count: raw.guest_count,
    price_per_night: raw.price_per_night,
    total_price: raw.total_price,
    status: raw.status,
    payment_deadline: raw.payment_deadline ?? '',
    created_at: createdAt,
    updated_at: updatedAt,
  };

  const payment: Payment = raw.payment
    ? {
        payment_id: raw.payment.payment_id,
        payment_code: raw.payment.payment_code,
        reservation_id: raw.payment.reservation_id,
        method: methodLabel,
        amount: raw.payment.amount,
        status: raw.payment.status,
        paid_at: raw.payment.paid_at ?? undefined,
        created_at: raw.payment.created_at ?? createdAt,
        updated_at: raw.payment.updated_at ?? updatedAt,
      }
    : {
        payment_id: 0,
        payment_code: '',
        reservation_id: raw.reservation_id,
        method: methodLabel,
        amount: raw.total_price,
        status: 'pending',
        created_at: createdAt,
        updated_at: updatedAt,
      };

  const statusLogs: ReservationStatusLog[] = (raw.status_logs ?? []).map((log) => ({
    log_id: log.log_id,
    reservation_id: log.reservation_id,
    old_status: log.old_status,
    new_status: log.new_status,
    changed_by: log.changed_by,
    changed_at: log.changed_at,
  }));

  return {
    reservation,
    payment,
    room_type_id: staticType?.room_type_id ?? raw.room_type_id ?? 0,
    room_type_name: staticType?.name ?? raw.room_type_name ?? '',
    room_category: staticType?.category ?? '',
    room_number: raw.room_number ?? '',
    room_image: raw.room_image || staticType?.image || '',
    location_note: staticType?.location_note ?? '',
    guest_name: raw.user_name || user?.name || '',
    guest_email: raw.user_email || user?.email || '',
    guest_phone: raw.user_phone || user?.phone || '',
    preferences: [],
    voucher_code: raw.voucher_code ?? undefined,
    discount_amount: raw.discount_amount ?? 0,
    refund_note:
      raw.status === 'cancelled' && raw.payment?.status === 'refunded'
        ? `Dana 100% dikembalikan ke metode ${methodLabel}.`
        : undefined,
    status_logs: statusLogs,
  };
}


export interface RoomTypeAvailability {
  room_type_id: number;
  name: string;
  total_rooms: number;
  reserved_rooms: number;
  remaining: number;
}

export async function checkRoomTypeAvailability(
  roomTypeId: number,
  checkIn: string,
  checkOut: string,
  guests?: number,
): Promise<RoomTypeAvailability | null> {
  const params = new URLSearchParams({
    room_type_id: String(roomTypeId),
    check_in: checkIn,
    check_out: checkOut,
  });
  if (guests) params.set('guests', String(guests));
  const response = await apiRequest<{ data: { room_type_availability?: RoomTypeAvailability[] } }>(
    `/rooms/available?${params.toString()}`,
  );
  return response.data.room_type_availability?.[0] ?? null;
}

export async function checkRoomTypeAvailabilityForRoomNumber(
  roomNumber: string,
  checkIn: string,
  checkOut: string,
  guests?: number,
): Promise<RoomTypeAvailability | null> {
  const response = await apiRequest<{ data: Record<string, any>[] }>('/rooms');
  const rooms = response?.data ?? [];
  const match = rooms.find(
    (room) => String(room.room_number ?? room.nomorKamar ?? '') === String(roomNumber),
  );
  if (!match) return null;
  return checkRoomTypeAvailability(Number(match.room_type_id), checkIn, checkOut, guests);
}

export async function listVouchers(subtotal?: number): Promise<Voucher[]> {
  const query = typeof subtotal === 'number' ? `?subtotal=${encodeURIComponent(String(Math.max(0, Math.round(subtotal))))}` : '';
  const response = await apiRequest<{ data: Voucher[] }>(`/vouchers${query}`);
  return response?.data ?? [];
}

export async function listMyReservations(): Promise<ApiReservation[]> {
  const response = await apiRequest<{ data: ApiReservation[] }>('/reservations');
  return response?.data ?? [];
}

async function resolveBackendRoomId(record: BookingRecord): Promise<number> {
  const response = await apiRequest<{ data: Record<string, any>[] }>('/rooms');
  const rooms = response?.data ?? [];
  const match = rooms.find(
    (room) => String(room.room_number ?? room.nomorKamar ?? '') === String(record.room_number),
  );
  if (!match) {
    throw new Error(`Kamar ${record.room_number} tidak ditemukan di server.`);
  }
  return Number(match.room_id ?? toNumericId(match.id));
}

export interface PaymentInitiationResult {
  record: BookingRecord;
  checkout: SnapCheckoutIntent | null;
  paymentState: CustomerPaymentState;
  message?: string;
}

interface PaymentInitiationResponse {
  message: string;
  data: {
    reservation: ApiReservation;
    payment: ApiPayment;
    checkout: SnapCheckoutIntent | null;
    state: PaymentStatus;
  };
}

function customerPaymentState(status: PaymentStatus, reservationStatus: ReservationStatus): CustomerPaymentState {
  if (status === 'paid') return 'paid';
  if (status === 'expired') return 'expired';
  if (status === 'failed') return 'failed';
  if (status === 'cancelled' || status === 'refunded' || reservationStatus === 'cancelled') return 'cancelled';
  return 'pending';
}

export async function initiateReservationPayment(
  reservationId: number,
  method: string,
  user?: User | null,
): Promise<PaymentInitiationResult> {
  const response = await apiRequest<PaymentInitiationResponse>(
    `/reservations/${toNumericId(reservationId)}/pay`,
    { method: 'POST', body: { method } },
  );

  const checkout = normalizeSnapCheckoutIntent(response.data.checkout);
  const paymentState = customerPaymentState(response.data.payment.status, response.data.reservation.status);
  const fallbackPendingMessage =
    paymentState === 'pending' && method !== 'tunai' && !checkout
      ? 'Token pembayaran Midtrans belum tersedia. Silakan coba kembali.'
      : undefined;

  return {
    record: toBookingRecord(response.data.reservation, user),
    checkout,
    paymentState,
    message: response.message || fallbackPendingMessage,
  };
}

export async function createMyReservation(record: BookingRecord, user?: User | null): Promise<PaymentInitiationResult> {
  const roomId = await resolveBackendRoomId(record);
  const methodCode = paymentMethodToCode(record.payment.method);
  const response = await apiRequest<{ data: ApiReservation }>('/reservations', {
    method: 'POST',
    body: {
      room_id: roomId,
      check_in: record.reservation.check_in,
      check_out: record.reservation.check_out,
      guest_count: record.reservation.guest_count,
      payment_method: methodCode,
      voucher_code: record.voucher_code || undefined,
    },
  });

  const createdRecord = toBookingRecord(response.data, user);
  if (methodCode === 'tunai') {
    return {
      record: createdRecord,
      checkout: null,
      paymentState: 'pending',
      message: 'Reservasi menunggu pembayaran di resepsionis.',
    };
  }

  try {
    return await initiateReservationPayment(response.data.reservation_id, methodCode, user);
  } catch (error) {
    // Reservation creation has already committed. Refresh its canonical state and keep it
    // visible so a payment retry does not accidentally create another reservation.
    let currentRecord = createdRecord;
    try {
      const latest = await listMyReservations();
      const current = latest.find((item) => item.reservation_id === response.data.reservation_id);
      if (current) currentRecord = toBookingRecord(current, user);
    } catch {
      // Preserve the original server response if the refresh endpoint is temporarily unavailable.
    }

    return {
      record: currentRecord,
      checkout: null,
      paymentState: customerPaymentState(currentRecord.payment.status, currentRecord.reservation.status),
      message: error instanceof Error ? error.message : 'Pembayaran belum dapat dimulai. Coba lagi dari riwayat reservasi.',
    };
  }
}

export async function payReservationRequest(reservationId: number, method = 'transfer', user?: User | null): Promise<PaymentInitiationResult> {
  return initiateReservationPayment(reservationId, method, user);
}

export async function cancelReservationRequest(reservationId: number): Promise<void> {
  await apiRequest(`/reservations/${toNumericId(reservationId)}/cancel`, { method: 'PATCH' });
}

export async function forgotPasswordRequest(email: string): Promise<string> {
  const response = await apiRequest<{ message: string }>('/auth/forgot-password', {
    method: 'POST',
    body: { email },
  });
  return response.message;
}

export async function resetPasswordRequest(payload: {
  email: string;
  token: string;
  password: string;
  password_confirmation: string;
}): Promise<string> {
  const response = await apiRequest<{ message: string }>('/auth/reset-password', {
    method: 'POST',
    body: payload,
  });
  return response.message;
}

export async function resendVerificationEmailRequest(): Promise<string> {
  const response = await apiRequest<{ message: string }>('/auth/email/resend', {
    method: 'POST',
  });
  return response.message;
}
