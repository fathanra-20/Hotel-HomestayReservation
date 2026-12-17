import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ChevronRight,
  Check,
  Clock,
  User as UserIcon,
  Mail,
  ShieldCheck,
  CreditCard,
  QrCode,
  Building2,
  Lock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Star,
  MapPin,
  Info,
  TicketPercent,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { ROOM_TYPES } from '../data/rooms';
import { useAuth } from '../context/AuthContext';
import { useBookings } from '../context/BookingContext';
import {
  formatRupiah,
  formatShortDate,
  calculateNights,
  calculateTaxAndService,
} from '../utils/format';
import type { BookingRecord } from '../types';
import type { Voucher } from '../types';
import { checkRoomTypeAvailabilityForRoomNumber, listVouchers, paymentMethodToCode } from '../services/hotelService';
import { openSnapCheckout, type CustomerPaymentState, type SnapCheckoutIntent } from '../services/midtransSnap';

type PaymentMethodKey = 'va' | 'qris' | 'card' | 'receptionist';
type BankKey = 'BCA' | 'MANDIRI' | 'BNI' | 'BRI';

const PAYMENT_STATE_LABELS: Record<CustomerPaymentState, string> = {
  pending: 'Menunggu pembayaran/konfirmasi',
  paid: 'Lunas',
  failed: 'Pembayaran gagal',
  cancelled: 'Pembayaran dibatalkan',
  expired: 'Pembayaran kedaluwarsa',
};

const PREFERENCE_OPTIONS = [
  'Kamar Bebas Asap Rokok',
  'Check-in Fleksibel & Welcome Drink',
  'Aromaterapi Lilin Lavender & Cendana',
  'Dekorasi Honeymoon / Anniversary',
];

function getVoucherReason(voucher: Voucher, subtotal: number): string | null {
  if (!voucher.is_active) return 'Voucher sedang tidak aktif.';
  const now = Date.now();
  if (voucher.starts_at && new Date(voucher.starts_at).getTime() > now) {
    return 'Voucher belum dapat digunakan.';
  }
  if (voucher.expires_at && new Date(voucher.expires_at).getTime() < now) {
    return 'Voucher sudah kedaluwarsa.';
  }
  if (voucher.remaining_quota !== null && voucher.remaining_quota !== undefined && voucher.remaining_quota <= 0) {
    return 'Kuota voucher sudah habis.';
  }
  if (voucher.quota !== null && voucher.quota !== undefined && voucher.used_count >= voucher.quota) {
    return 'Kuota voucher sudah habis.';
  }
  if (subtotal < voucher.min_transaction) {
    return `Minimal transaksi ${formatRupiah(voucher.min_transaction)}`;
  }
  return null;
}

function voucherDiscount(voucher: Voucher | null, subtotal: number): number {
  if (!voucher) return 0;
  if (voucher.discount_type === 'percent') {
    const raw = Math.round((subtotal * voucher.discount_value) / 100);
    return Math.min(raw, subtotal, voucher.max_discount ?? raw);
  }
  return Math.min(voucher.discount_value, subtotal);
}

function formatVoucherValidUntil(value?: string | null): string {
  if (!value) return 'Tanpa batas waktu';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export const CheckoutPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { addBooking, startPayment, refreshBookings } = useBookings();

  const roomTypeId = Number(searchParams.get('roomTypeId')) || 1;
  const room = useMemo(
    () => ROOM_TYPES.find((r) => r.room_type_id === roomTypeId) || ROOM_TYPES[0],
    [roomTypeId],
  );
  const roomIdParam = Number(searchParams.get('roomId')) || room.rooms[0]?.room_id || 101;
  const selectedUnit =
    room.rooms.find((u) => u.room_id === roomIdParam) || room.rooms[0];

  const checkIn = searchParams.get('checkIn') || '2026-12-14';
  const checkOut = searchParams.get('checkOut') || '2026-12-17';
  const guests = Number(searchParams.get('guests')) || 2;
  const nights = calculateNights(checkIn, checkOut);

  // Stepper state (Step 1 & 2 visible together on checkout form, Step 3 on confirmation)
  const [step, setStep] = useState<1 | 2 | 3>(2);

  // 1-hour payment deadline countdown (3600 seconds)
  const [secondsLeft, setSecondsLeft] = useState(3600);
  useEffect(() => {
    if (step === 3) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  // Guest form state
  const [guestName, setGuestName] = useState(user?.name || 'Aditya Pratama');
  const [guestEmail, setGuestEmail] = useState(user?.email || 'aditya.pratama@gmail.com');
  const [guestPhone, setGuestPhone] = useState('812-8890-4122');
  const [selfBooking, setSelfBooking] = useState(true);
  const [preferences, setPreferences] = useState<string[]>([
    'Kamar Bebas Asap Rokok',
    'Check-in Fleksibel & Welcome Drink',
    'Aromaterapi Lilin Lavender & Cendana',
  ]);

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodKey>('va');
  const [selectedBank, setSelectedBank] = useState<BankKey>('BCA');

  // Voucher state
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [appliedVoucher, setAppliedVoucher] = useState<Voucher | null>(null);
  const [voucherMessage, setVoucherMessage] = useState('');
  const [voucherModalOpen, setVoucherModalOpen] = useState(false);
  const [expandedTermsCode, setExpandedTermsCode] = useState<string | null>(null);
  const [availabilityWarning, setAvailabilityWarning] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Terms & created booking
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedRecord, setConfirmedRecord] = useState<BookingRecord | null>(null);
  const [paymentState, setPaymentState] = useState<CustomerPaymentState>('pending');
  const [paymentMessage, setPaymentMessage] = useState('');
  const [isRetryingPayment, setIsRetryingPayment] = useState(false);

  const handleCanonicalPaymentStatus = (snapshot: { payment_status: CustomerPaymentState; reservation_status: string }) => {
    setPaymentState(snapshot.payment_status);
    setPaymentMessage(
      snapshot.payment_status === 'paid' && snapshot.reservation_status === 'cancelled'
        ? 'Midtrans mencatat pembayaran setelah reservasi dibatalkan. Reservasi tidak diaktifkan kembali; hubungi pengelola untuk refund/rekonsiliasi.'
        : 'Status diperbarui dari server pembayaran.',
    );
    void refreshBookings();
  };

  const showSnapCheckout = async (checkout: SnapCheckoutIntent) => {
    try {
      setPaymentMessage('Selesaikan pembayaran pada halaman Midtrans. Status akan dikonfirmasi oleh server.');
      await openSnapCheckout(
        checkout,
        handleCanonicalPaymentStatus,
        (message) => setPaymentMessage(`${message} Status reservasi tetap menunggu konfirmasi server.`),
      );
    } catch (error) {
      setPaymentMessage(error instanceof Error ? error.message : 'Snap Checkout belum dapat dibuka.');
    }
  };

  const retryPayment = async () => {
    if (!confirmedRecord || isRetryingPayment) return;
    setIsRetryingPayment(true);
    try {
      const result = await startPayment(
        confirmedRecord.reservation.reservation_id,
        paymentMethodToCode(confirmedRecord.payment.method),
      );
      setConfirmedRecord(result.record);
      setPaymentState(result.paymentState);
      setPaymentMessage(
        result.message
          || (!result.checkout && result.paymentState === 'pending' && paymentMethodToCode(result.record.payment.method) !== 'tunai'
            ? 'Token pembayaran Midtrans belum tersedia. Silakan coba buka pembayaran lagi.'
            : ''),
      );
      if (result.checkout?.snap_token) await showSnapCheckout(result.checkout);
    } catch (error) {
      setPaymentMessage(error instanceof Error ? error.message : 'Pembayaran belum dapat dimulai.');
    } finally {
      setIsRetryingPayment(false);
    }
  };

  const togglePreference = (pref: string) => {
    setPreferences((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref],
    );
  };

  const subtotal = room.price * nights;
  const discountAmount = useMemo(
    () => voucherDiscount(appliedVoucher, subtotal),
    [appliedVoucher, subtotal],
  );

  const taxAndService = calculateTaxAndService(subtotal, 0.11);
  const totalPayment = Math.max(0, subtotal - discountAmount + taxAndService);

  useEffect(() => {
    let active = true;
    listVouchers(subtotal)
      .then((items) => {
        if (active) setVouchers(items);
      })
      .catch(() => {
        if (active) setVouchers([]);
      });
    return () => {
      active = false;
    };
  }, [subtotal]);

  useEffect(() => {
    let active = true;
    checkRoomTypeAvailabilityForRoomNumber(
      selectedUnit?.room_number || '',
      checkIn,
      checkOut,
      guests,
    )
      .then((availability) => {
        if (!active) return;
        if (availability && availability.remaining < 1) {
          setAvailabilityWarning(
            `Kamar tipe ${availability.name} tidak tersedia pada tanggal yang dipilih. Silakan pilih tanggal atau tipe kamar lain.`,
          );
        } else {
          setAvailabilityWarning('');
        }
      })
      .catch(() => {
        if (active) setAvailabilityWarning('');
      });
    return () => {
      active = false;
    };
  }, [selectedUnit?.room_number, checkIn, checkOut, guests]);

  const handleSelectVoucher = (voucher: Voucher) => {
    const reason = getVoucherReason(voucher, subtotal);
    if (reason) {
      setVoucherMessage(reason);
      return;
    }
    setAppliedVoucher(voucher);
    setVoucherMessage('');
    setVoucherModalOpen(false);
  };

  const handleCancelVoucher = () => {
    setAppliedVoucher(null);
    setVoucherMessage('');
  };

  const resolvePaymentLabel = () => {
    if (paymentMethod === 'va') return `Virtual Account ${selectedBank}`;
    if (paymentMethod === 'qris') return 'QRIS & Dompet Digital';
    if (paymentMethod === 'card') return 'Kartu Kredit / Debit';
    return 'Bayar di Resepsionis';
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg('');

    if (!guestName.trim() || !guestEmail.trim() || !guestPhone.trim()) {
      setErrorMsg('Mohon lengkapi nama lengkap, email, dan nomor WhatsApp tamu.');
      return;
    }
    if (!agreedTerms) {
      setErrorMsg('Mohon setujui Syarat & Ketentuan RISE Sanctuary untuk melanjutkan.');
      return;
    }
    if (secondsLeft === 0) {
      setErrorMsg('Batas waktu pembayaran 1 jam telah habis. Silakan muat ulang halaman.');
      return;
    }

    const now = new Date();
    const deadline = new Date(now.getTime() + 60 * 60 * 1000);
    const reservationId = Math.floor(100000 + Math.random() * 899999);
    const bookingCode = `#RI-${reservationId}`;

    const newRecord: BookingRecord = {
      reservation: {
        reservation_id: reservationId,
        booking_code: bookingCode,
        user_id: user?.user_id || 1,
        room_id: selectedUnit?.room_id || 101,
        check_in: checkIn,
        check_out: checkOut,
        total_nights: nights,
        guest_count: guests,
        price_per_night: room.price,
        total_price: totalPayment,
        status: 'pending',
        payment_deadline: deadline.toISOString(),
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
      payment: {
        payment_id: reservationId + 10,
        payment_code: `PAY-RI-${reservationId}`,
        reservation_id: reservationId,
        method: resolvePaymentLabel(),
        amount: totalPayment,
        status: 'pending',
        paid_at: undefined,
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
      room_type_id: room.room_type_id,
      room_type_name: room.name,
      room_category: room.category,
      room_number: selectedUnit?.room_number || 'SV-101',
      room_image: room.image,
      location_note: room.location_note,
      guest_name: guestName.trim(),
      guest_email: guestEmail.trim(),
      guest_phone: `+62 ${guestPhone.trim()}`,
      preferences,
      voucher_code: appliedVoucher?.code || undefined,
      discount_amount: discountAmount || undefined,
      status_logs: [
        {
          log_id: Date.now(),
          reservation_id: reservationId,
          old_status: 'draft',
          new_status: 'pending',
          changed_by: user?.user_id || 1,
          changed_at: now.toISOString(),
        },
      ],
    };

    setIsSubmitting(true);
    try {
      const result = await addBooking(newRecord);
      setConfirmedRecord(result.record);
      setPaymentState(result.paymentState);
      setPaymentMessage(
        result.message
          || (!result.checkout && result.paymentState === 'pending' && paymentMethodToCode(result.record.payment.method) !== 'tunai'
            ? 'Token pembayaran Midtrans belum tersedia. Silakan coba buka pembayaran lagi.'
            : ''),
      );
      setStep(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (result.checkout?.snap_token) await showSnapCheckout(result.checkout);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan reservasi. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#9B6B43] mb-5">
          <Link to="/" className="hover:text-[#4A2E1B]">
            Beranda
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/rooms" className="hover:text-[#4A2E1B]">
            Pilihan Kamar
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to={`/rooms/${room.room_type_id}`} className="hover:text-[#4A2E1B] truncate max-w-[160px] sm:max-w-none">
            {room.name}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-[#4A2E1B]">Pembayaran</span>
        </nav>

        {/* Stepper & 1-Hour Payment Deadline Timer */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-8 border-b border-[#EAE2D6]">
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            {/* Step 1 */}
            <button
              type="button"
              onClick={() => step !== 3 && setStep(1)}
              className="flex items-center gap-2 cursor-pointer"
            >
              <span className="w-6 h-6 rounded-full bg-[#4A2E1B] text-[#FDFBF7] flex items-center justify-center text-xs font-bold">
                <Check className="w-3.5 h-3.5" />
              </span>
              <span className="text-xs font-bold tracking-wider uppercase text-[#4A2E1B]">
                1. Data Tamu
              </span>
            </button>

            <div className="w-8 h-px bg-[#D8CCBC]" />

            {/* Step 2 */}
            <button
              type="button"
              onClick={() => step !== 3 && setStep(2)}
              className="flex items-center gap-2 cursor-pointer"
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  step >= 2
                    ? 'bg-[#4A2E1B] text-[#FDFBF7]'
                    : 'bg-[#F5EFE6] text-[#9B6B43] border border-[#EAE2D6]'
                }`}
              >
                {step === 3 ? <Check className="w-3.5 h-3.5" /> : '2'}
              </span>
              <span
                className={`text-xs font-bold tracking-wider uppercase ${
                  step >= 2 ? 'text-[#4A2E1B]' : 'text-[#9B6B43]'
                }`}
              >
                2. Pembayaran
              </span>
            </button>

            <div className="w-8 h-px bg-[#D8CCBC]" />

            {/* Step 3 */}
            <div className="flex items-center gap-2">
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  step === 3
                    ? 'bg-[#C5A059] text-[#4A2E1B]'
                    : 'bg-[#F5EFE6] text-[#9B6B43] border border-[#EAE2D6]'
                }`}
              >
                3
              </span>
              <span
                className={`text-xs font-bold tracking-wider uppercase ${
                  step === 3 ? 'text-[#4A2E1B]' : 'text-[#9B6B43]'
                }`}
              >
                3. Konfirmasi
              </span>
            </div>
          </div>

          {step !== 3 && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F5EFE6] border border-[#EAE2D6] text-xs text-[#4A2E1B] self-start md:self-auto">
              <Clock className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Batas waktu pembayaran (maks. 1 jam) •</span>
              <strong className="font-mono text-sm text-[#4A2E1B]">{formatTimer(secondsLeft)}</strong>
            </div>
          )}
        </div>

        {/* STEP 3: CONFIRMATION VIEW */}
        {step === 3 && confirmedRecord ? (
          <div className="max-w-3xl mx-auto bg-white border border-[#EAE2D6] rounded-3xl p-8 sm:p-10 shadow-lg space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#EAE2D6]">
              <div className="flex items-center gap-4">
                {paymentState === 'paid' && confirmedRecord.reservation.status !== 'cancelled' ? (
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                ) : paymentState === 'pending' ? (
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                    <Clock className="w-6 h-6" />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200 text-red-700 flex items-center justify-center shrink-0">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                )}
                <div>
                  <p className="text-[11px] font-bold tracking-widest uppercase text-[#C5A059]">
                    {paymentState === 'paid' && confirmedRecord.reservation.status !== 'cancelled'
                      ? 'PEMBAYARAN TERKONFIRMASI'
                      : paymentState === 'pending'
                        ? 'MENUNGGU PEMBAYARAN'
                        : 'STATUS RESERVASI & PEMBAYARAN'}
                  </p>
                  <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#4A2E1B]">
                    {paymentState === 'paid' && confirmedRecord.reservation.status === 'cancelled'
                      ? 'Pembayaran Terbaca, Reservasi Dibatalkan'
                      : paymentState === 'paid'
                        ? 'Pembayaran & Reservasi Dikonfirmasi'
                        : paymentState === 'pending' && confirmedRecord.payment.method === 'Bayar di Resepsionis'
                        ? 'Menunggu Pembayaran di Resepsionis'
                        : PAYMENT_STATE_LABELS[paymentState]}
                  </h1>
                </div>
              </div>
              <Badge
                variant={
                  confirmedRecord.reservation.status === 'confirmed' ? 'success' : 'gold'
                }
              >
                {confirmedRecord.reservation.booking_code}
              </Badge>
            </div>

            <div
              className={`rounded-xl border p-4 text-sm ${
                paymentState === 'paid'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : paymentState === 'pending'
                    ? 'border-amber-200 bg-amber-50 text-amber-900'
                    : 'border-red-200 bg-red-50 text-red-800'
              }`}
              aria-live="polite"
            >
              <strong>Status pembayaran: {PAYMENT_STATE_LABELS[paymentState]}</strong>
              <p className="mt-1 text-xs">{paymentMessage || 'Status reservasi mengikuti konfirmasi backend, bukan callback browser.'}</p>
              {paymentState === 'pending' && confirmedRecord.payment.method !== 'Bayar di Resepsionis' && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  disabled={isRetryingPayment}
                  onClick={retryPayment}
                >
                  {isRetryingPayment ? 'Menyiapkan pembayaran...' : 'Coba buka pembayaran lagi'}
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FDFBF7] border border-[#EAE2D6] rounded-2xl p-5 text-xs">
              <div>
                <span className="text-[#9B6B43] block">Akomodasi &amp; Unit</span>
                <strong className="text-sm text-[#4A2E1B]">
                  {confirmedRecord.room_type_name} ({confirmedRecord.room_number})
                </strong>
              </div>
              <div>
                <span className="text-[#9B6B43] block">Nama Tamu Utama</span>
                <strong className="text-sm text-[#4A2E1B]">{confirmedRecord.guest_name}</strong>
              </div>
              <div>
                <span className="text-[#9B6B43] block">Check-In — Check-Out</span>
                <strong className="text-sm text-[#4A2E1B]">
                  {formatShortDate(confirmedRecord.reservation.check_in)} —{' '}
                  {formatShortDate(confirmedRecord.reservation.check_out)} (
                  {confirmedRecord.reservation.total_nights} Malam)
                </strong>
              </div>
              <div>
                <span className="text-[#9B6B43] block">Metode Pembayaran</span>
                <strong className="text-sm text-[#4A2E1B]">{confirmedRecord.payment.method}</strong>
              </div>
              <div>
                <span className="text-[#9B6B43] block">Kode Pembayaran</span>
                <strong className="font-mono text-sm text-[#4A2E1B]">
                  {confirmedRecord.payment.payment_code}
                </strong>
              </div>
              <div>
                <span className="text-[#9B6B43] block">Total Tagihan</span>
                <strong className="font-serif text-lg text-[#4A2E1B]">
                  {formatRupiah(confirmedRecord.reservation.total_price)}
                </strong>
              </div>
            </div>

            {confirmedRecord.payment.method === 'Bayar di Resepsionis' && (
              <div className="p-4 rounded-xl bg-[#F5EFE6] border border-[#EAE2D6] flex items-start gap-3 text-xs text-[#4A2E1B]">
                <Info className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  Kamar Anda telah dikunci atas nama <strong>{confirmedRecord.guest_name}</strong>.
                  Silakan tunjukkan kode reservasi{' '}
                  <strong>{confirmedRecord.reservation.booking_code}</strong> dan selesaikan
                  pembayaran langsung di meja resepsionis saat check-in (pukul 14:00 WITA).
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Link to="/rooms">
                <Button variant="outline" size="md">
                  Kembali ke Pilihan Kamar
                </Button>
              </Link>
              <Link to="/bookings">
                <Button variant="primary" size="lg">
                  Lihat Riwayat Pemesanan
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          /* STEP 1 & 2: FORM & SUMMARY */
          <form onSubmit={handleConfirmBooking} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column */}
            <div className="lg:col-span-7 space-y-6">
              {/* Data Pemesan & Tamu Utama */}
              <section className="bg-white border border-[#EAE2D6] rounded-2xl p-6 sm:p-7 space-y-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#C5A059]">
                      PROFIL RESERVASI
                    </p>
                    <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#4A2E1B] mt-1">
                      Data Pemesan &amp; Tamu Utama
                    </h2>
                    <p className="text-xs text-[#7A5E4B] mt-1">
                      E-voucher resmi dan kode akses suaka akan dikirimkan langsung ke kontak ini.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold tracking-wider uppercase text-[#4A2E1B] mb-1.5">
                      Nama Lengkap Sesuai KTP / Paspor
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-[#9B6B43] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#F7F3EC]/70 border border-[#EAE2D6] text-xs sm:text-sm text-[#4A2E1B] focus:outline-none focus:border-[#9B6B43]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold tracking-wider uppercase text-[#4A2E1B] mb-1.5">
                      Alamat Surel Aktif
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#9B6B43] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#F7F3EC]/70 border border-[#EAE2D6] text-xs sm:text-sm text-[#4A2E1B] focus:outline-none focus:border-[#9B6B43]"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold tracking-wider uppercase text-[#4A2E1B] mb-1.5">
                    Nomor WhatsApp / Seluler
                  </label>
                  <div className="flex">
                    <span className="px-3.5 py-2.5 rounded-l-xl bg-[#F5EFE6] border border-r-0 border-[#EAE2D6] text-xs sm:text-sm font-semibold text-[#7A5E4B]">
                      +62
                    </span>
                    <input
                      type="tel"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      className="flex-1 px-3.5 py-2.5 rounded-r-xl bg-[#F7F3EC]/70 border border-[#EAE2D6] text-xs sm:text-sm text-[#4A2E1B] focus:outline-none focus:border-[#9B6B43]"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-xs text-[#4A2E1B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selfBooking}
                    onChange={(e) => setSelfBooking(e.target.checked)}
                    className="rounded border-[#D8CCBC] accent-[#4A2E1B]"
                  />
                  Saya memesan kamar ini untuk diri sendiri (tamu utama sesuai kontak di atas)
                </label>

                <div className="pt-4 border-t border-[#EAE2D6]">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase text-[#9B6B43] mb-3">
                    <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
                    Preferensi Kenyamanan Suaka
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PREFERENCE_OPTIONS.map((pref) => {
                      const checked = preferences.includes(pref);
                      return (
                        <label
                          key={pref}
                          className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                            checked
                              ? 'bg-[#F7F3EC] border-[#9B6B43] text-[#4A2E1B] font-medium'
                              : 'bg-[#FDFBF7] border-[#EAE2D6] text-[#7A5E4B]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => togglePreference(pref)}
                            className="rounded border-[#D8CCBC] accent-[#4A2E1B]"
                          />
                          {pref}
                        </label>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Metode Pembayaran Resmi */}
              <section className="bg-white border border-[#EAE2D6] rounded-2xl p-6 sm:p-7 space-y-4 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#C5A059]">
                      VERIFIKASI &amp; KEAMANAN
                    </p>
                    <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#4A2E1B] mt-1">
                      Metode Pembayaran Resmi
                    </h2>
                    <p className="text-xs text-[#7A5E4B] mt-0.5">
                      Transaksi dilindungi enkripsi 256-bit berstandar perbankan.
                    </p>
                  </div>
                  <ShieldCheck className="w-5 h-5 text-[#C5A059] shrink-0" />
                </div>

                {/* 1. Virtual Account Bank */}
                <div
                  onClick={() => setPaymentMethod('va')}
                  className={`rounded-2xl border p-4 transition-all cursor-pointer ${
                    paymentMethod === 'va'
                      ? 'border-[#4A2E1B] bg-[#FDFBF7] shadow-sm'
                      : 'border-[#EAE2D6] bg-white hover:border-[#9B6B43]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === 'va'}
                        onChange={() => setPaymentMethod('va')}
                        className="accent-[#4A2E1B]"
                      />
                      <div>
                        <p className="text-sm font-bold text-[#4A2E1B]">Virtual Account Bank</p>
                        <p className="text-[11px] text-[#7A5E4B]">BCA, Mandiri Livin&apos;, BNI, BRI</p>
                      </div>
                    </div>
                    <Badge variant="gold">INSTAN</Badge>
                  </div>

                  {paymentMethod === 'va' && (
                    <div className="mt-4 pt-4 border-t border-[#EAE2D6] space-y-3">
                      <p className="text-[10px] font-bold tracking-wider uppercase text-[#9B6B43]">
                        Pilih Saluran Bank Penerbit:
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {(
                          [
                            { key: 'BCA', sub: 'Otomatis' },
                            { key: 'MANDIRI', sub: "Livin' VA" },
                            { key: 'BNI', sub: 'Virtual Account' },
                            { key: 'BRI', sub: 'BRIVA' },
                          ] as { key: BankKey; sub: string }[]
                        ).map((bank) => (
                          <button
                            key={bank.key}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedBank(bank.key);
                            }}
                            className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                              selectedBank === bank.key
                                ? 'border-[#4A2E1B] bg-white shadow-sm'
                                : 'border-[#EAE2D6] bg-[#FDFBF7] hover:border-[#9B6B43]'
                            }`}
                          >
                            <p className="text-xs font-bold text-[#4A2E1B]">{bank.key}</p>
                            <p className="text-[10px] text-[#9B6B43]">{bank.sub}</p>
                          </button>
                        ))}
                      </div>
                      <p className="text-[11px] text-[#7A5E4B] flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                        Nomor Virtual Account khusus akan dibuat segera setelah menekan tombol
                        &ldquo;Konfirmasi &amp; Bayar&rdquo;.
                      </p>
                    </div>
                  )}
                </div>

                {/* 2. QRIS & Dompet Digital */}
                <div
                  onClick={() => setPaymentMethod('qris')}
                  className={`rounded-2xl border p-4 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                    paymentMethod === 'qris'
                      ? 'border-[#4A2E1B] bg-[#FDFBF7] shadow-sm'
                      : 'border-[#EAE2D6] bg-white hover:border-[#9B6B43]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'qris'}
                      onChange={() => setPaymentMethod('qris')}
                      className="accent-[#4A2E1B]"
                    />
                    <div>
                      <p className="text-sm font-bold text-[#4A2E1B]">QRIS &amp; Dompet Digital</p>
                      <p className="text-[11px] text-[#7A5E4B]">
                        GoPay, OVO, ShopeePay, DANA &amp; BCA QRIS
                      </p>
                    </div>
                  </div>
                  <QrCode className="w-5 h-5 text-[#9B6B43]" />
                </div>

                {/* 3. Kartu Kredit / Debit */}
                <div
                  onClick={() => setPaymentMethod('card')}
                  className={`rounded-2xl border p-4 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'border-[#4A2E1B] bg-[#FDFBF7] shadow-sm'
                      : 'border-[#EAE2D6] bg-white hover:border-[#9B6B43]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                      className="accent-[#4A2E1B]"
                    />
                    <div>
                      <p className="text-sm font-bold text-[#4A2E1B]">
                        Kartu Kredit / Debit Internasional
                      </p>
                      <p className="text-[11px] text-[#7A5E4B]">
                        Visa, Mastercard, JCB, American Express (3D Secure)
                      </p>
                    </div>
                  </div>
                  <CreditCard className="w-5 h-5 text-[#9B6B43]" />
                </div>

                {/* 4. Bayar di Resepsionis */}
                <div
                  onClick={() => setPaymentMethod('receptionist')}
                  className={`rounded-2xl border p-4 transition-all cursor-pointer ${
                    paymentMethod === 'receptionist'
                      ? 'border-[#4A2E1B] bg-[#FDFBF7] shadow-sm'
                      : 'border-[#EAE2D6] bg-white hover:border-[#9B6B43]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === 'receptionist'}
                        onChange={() => setPaymentMethod('receptionist')}
                        className="accent-[#4A2E1B]"
                      />
                      <div>
                        <p className="text-sm font-bold text-[#4A2E1B]">Bayar di Resepsionis</p>
                        <p className="text-[11px] text-[#7A5E4B]">
                          Pembayaran dilakukan langsung di meja resepsionis saat check-in
                        </p>
                      </div>
                    </div>
                    <Building2 className="w-5 h-5 text-[#9B6B43]" />
                  </div>

                  {paymentMethod === 'receptionist' && (
                    <div className="mt-3 pt-3 border-t border-[#EAE2D6] text-[11px] text-[#7A5E4B] flex items-start gap-2">
                      <Info className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                      <span>
                        Reservasi Anda tetap tercatat di Riwayat Pemesanan dengan status{' '}
                        <strong className="text-[#4A2E1B]">Menunggu Pembayaran</strong>. Anda dapat
                        melunasi secara tunai atau kartu setibanya di Lobby Pavilion saat check-in.
                      </span>
                    </div>
                  )}
                </div>
              </section>

              {/* Kode Voucher */}
              <section className="bg-white border border-[#EAE2D6] rounded-2xl p-6 space-y-3 shadow-sm">
                <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#C5A059]">
                  PENAWARAN EKSKLUSIF
                </p>
                <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#4A2E1B]">
                  Kode Privilese &amp; Voucher Suaka
                </h2>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    readOnly
                    value={appliedVoucher?.code || ''}
                    onClick={() => setVoucherModalOpen(true)}
                    placeholder="Masukkan voucher"
                    aria-label="Voucher terpilih"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-[#F7F3EC]/70 border border-[#EAE2D6] text-xs sm:text-sm font-mono uppercase text-[#4A2E1B] placeholder:text-[#9B6B43]/60 focus:outline-none focus:border-[#9B6B43] cursor-pointer"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    onClick={() => {
                      setVoucherMessage('');
                      setVoucherModalOpen(true);
                    }}
                  >
                    <TicketPercent className="w-4 h-4" />
                    Pilih Voucher
                  </Button>
                </div>

                {voucherMessage && <p className="text-xs text-red-700">{voucherMessage}</p>}

                {appliedVoucher && (
                  <div className="p-3.5 rounded-xl bg-[#F5EFE6] border border-[#EAE2D6] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-[#C5A059] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#4A2E1B] truncate">
                          {appliedVoucher.name} ({appliedVoucher.code})
                        </p>
                        <p className="text-[11px] text-[#7A5E4B]">
                          Potongan privilese -{formatRupiah(discountAmount)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCancelVoucher}
                      className="text-[10px] font-bold tracking-wider uppercase text-[#9B6B43] hover:text-[#4A2E1B] cursor-pointer shrink-0"
                    >
                      Batalkan
                    </button>
                  </div>
                )}
              </section>

              {/* Terms & Submit */}
              <div className="space-y-4">
                {availabilityWarning && (
                  <div className="p-3.5 rounded-xl bg-[#F5EFE6] border border-[#C5A059] text-xs text-[#4A2E1B]">
                    {availabilityWarning}
                  </div>
                )}

                {errorMsg && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                    {errorMsg}
                  </div>
                )}

                <label className="flex items-start gap-2.5 text-xs text-[#7A5E4B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreedTerms}
                    onChange={(e) => setAgreedTerms(e.target.checked)}
                    className="mt-0.5 rounded border-[#D8CCBC] accent-[#4A2E1B]"
                  />
                  <span>
                    Saya menyetujui{' '}
                    <strong className="text-[#4A2E1B] underline">
                      Syarat &amp; Ketentuan RISE Sanctuary
                    </strong>
                    , serta memahami kebijakan pembatalan fleksibel bebas biaya hingga 48 jam
                    sebelum tanggal kedatangan.
                  </span>
                </label>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  className="py-4 text-xs tracking-wider uppercase"
                  disabled={isSubmitting}
                >
                  <Lock className="w-4 h-4" />
                  {isSubmitting
                    ? 'Memproses...'
                    : paymentMethod === 'receptionist'
                      ? `Konfirmasi Reservasi (Bayar di Resepsionis) ${formatRupiah(totalPayment)}`
                      : `Konfirmasi & Bayar ${formatRupiah(totalPayment)}`}
                  <ArrowRight className="w-4 h-4" />
                </Button>

                <div className="flex items-center justify-center gap-6 text-[10px] font-semibold tracking-wider uppercase text-[#9B6B43]">
                  <span>Garansi Resmi Resor</span>
                  <span>•</span>
                  <span>Concierge 24 Jam</span>
                </div>
              </div>
            </div>

            {/* Right Column: Sticky Summary */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="bg-white border border-[#EAE2D6] rounded-2xl overflow-hidden shadow-lg">
                <div className="relative h-48 bg-[#EFE8DC]">
                  <img
                    src={room.image}
                    alt={room.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2A190E]/70 via-transparent to-transparent" />
                  <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between">
                    <Badge variant="dark">{room.badge_label || 'KOLEKSI TERPOPULER'}</Badge>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-xs font-bold text-[#4A2E1B]">
                      <Star className="w-3 h-3 fill-[#C5A059] text-[#C5A059]" />
                      {room.rating.toFixed(2)} ({room.review_count} ulasan)
                    </span>
                  </div>
                </div>

                <div className="p-6 space-y-5">
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-[#4A2E1B]">{room.name}</h3>
                    <p className="flex items-center gap-1.5 text-xs text-[#9B6B43] mt-1">
                      <MapPin className="w-3.5 h-3.5 text-[#C5A059]" />
                      {room.location_note} • {room.area_sqm} m² • Unit {selectedUnit?.room_number}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      <span className="px-2.5 py-1 rounded-md bg-[#F7F3EC] text-[10px] font-semibold text-[#4A2E1B]">
                        {room.bed_type}
                      </span>
                      <span className="px-2.5 py-1 rounded-md bg-[#F7F3EC] text-[10px] font-semibold text-[#4A2E1B]">
                        {room.category}
                      </span>
                      <span className="px-2.5 py-1 rounded-md bg-[#F7F3EC] text-[10px] font-semibold text-[#4A2E1B]">
                        Sarapan Artisanal {guests} Tamu
                      </span>
                    </div>
                  </div>

                  {/* Check-In / Check-Out box */}
                  <div className="bg-[#FDFBF7] border border-[#EAE2D6] rounded-xl p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase text-[#9B6B43]">Check-In</p>
                        <p className="text-xs font-bold text-[#4A2E1B] mt-0.5">
                          {formatShortDate(checkIn)}
                        </p>
                        <p className="text-[10px] text-[#9B6B43]">Mulai 14:00 WITA</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase text-[#9B6B43]">Check-Out</p>
                        <p className="text-xs font-bold text-[#4A2E1B] mt-0.5">
                          {formatShortDate(checkOut)}
                        </p>
                        <p className="text-[10px] text-[#9B6B43]">Hingga 12:00 WITA</p>
                      </div>
                    </div>
                    <div className="pt-2.5 border-t border-[#EAE2D6] flex items-center justify-between text-[11px]">
                      <span className="text-[#9B6B43] font-semibold uppercase">Durasi Menginap</span>
                      <strong className="text-[#4A2E1B]">
                        {nights} MALAM • 1 UNIT ({guests} DEWASA)
                      </strong>
                    </div>
                  </div>

                  {/* Price Breakdown */}
                  <div className="space-y-2.5 text-xs">
                    <div className="flex items-center justify-between text-[#7A5E4B]">
                      <span>
                        Tarif Kamar ({nights} Malam x {formatRupiah(room.price)})
                      </span>
                      <span className="font-semibold text-[#4A2E1B]">{formatRupiah(subtotal)}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex items-center justify-between text-emerald-700">
                        <span>Diskon voucher{appliedVoucher ? ` (${appliedVoucher.code})` : ''}</span>
                        <span className="font-semibold">-{formatRupiah(discountAmount)}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-[#7A5E4B]">
                      <span>Layanan Butler Privat 24 Jam</span>
                      <span className="font-semibold text-emerald-700">GRATIS</span>
                    </div>
                    <div className="flex items-center justify-between text-[#7A5E4B]">
                      <span>Pajak Resor &amp; Biaya Layanan (11%)</span>
                      <span className="font-semibold text-[#4A2E1B]">
                        {formatRupiah(taxAndService)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#EAE2D6] flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase text-[#4A2E1B]">Total Pembayaran</p>
                      <p className="text-[10px] text-[#9B6B43]">Termasuk seluruh retribusi &amp; pajak</p>
                    </div>
                    <p className="font-serif text-2xl font-bold text-[#4A2E1B]">
                      {formatRupiah(totalPayment)}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#EAE2D6] space-y-2 text-[11px] text-[#7A5E4B]">
                    <p className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                      Pembatalan bebas biaya penuh hingga 48 jam sebelum kedatangan.
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-semibold text-[#4A2E1B]">Ada pertanyaan khusus?</span>
                      <a href="tel:+623618902888" className="font-semibold text-[#9B6B43] hover:text-[#4A2E1B]">
                        Hubungi Butler →
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </form>
        )}
      </main>


      <Modal
        isOpen={voucherModalOpen}
        onClose={() => setVoucherModalOpen(false)}
        title="Pilih Voucher"
        maxWidthClass="max-w-2xl"
      >
        <div className="space-y-3">
          {vouchers.length === 0 ? (
            <p className="text-xs text-[#7A5E4B]">Belum ada voucher yang tersedia saat ini.</p>
          ) : (
            vouchers.map((voucher) => {
              const reason = getVoucherReason(voucher, subtotal);
              const ineligible = Boolean(reason);
              const isApplied = appliedVoucher?.voucher_id === voucher.voucher_id;
              const termsOpen = expandedTermsCode === voucher.code;
              const discountLabel =
                voucher.discount_type === 'percent'
                  ? `${voucher.discount_value}%`
                  : formatRupiah(voucher.discount_value);

              return (
                <div
                  key={voucher.voucher_id}
                  className={`relative overflow-hidden rounded-2xl border border-[#EAE2D6] bg-white shadow-sm transition-opacity ${
                    ineligible ? 'opacity-55' : ''
                  }`}
                >
                  <div className="flex">
                    <div className="w-24 sm:w-32 shrink-0 bg-[#4A2E1B] text-[#FDFBF7] p-3 sm:p-4 flex flex-col items-center justify-center text-center">
                      <span className="text-[9px] font-bold tracking-widest uppercase text-[#C5A059]">
                        Diskon
                      </span>
                      <strong className="font-serif text-lg sm:text-2xl leading-tight mt-1">
                        {discountLabel}
                      </strong>
                      {voucher.discount_type === 'percent' && voucher.max_discount ? (
                        <span className="text-[9px] text-[#EFE8DC]/80 mt-1 leading-tight">
                          Maks. {formatRupiah(voucher.max_discount)}
                        </span>
                      ) : null}
                    </div>
                    <div className="relative flex-1 min-w-0 p-3 sm:p-4 border-l border-dashed border-[#D8CCBC]">
                      <span className="absolute -left-2 -top-2 w-4 h-4 rounded-full bg-[#FDFBF7] border border-[#EAE2D6]" />
                      <span className="absolute -left-2 -bottom-2 w-4 h-4 rounded-full bg-[#FDFBF7] border border-[#EAE2D6]" />
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#4A2E1B]">{voucher.name}</p>
                          <p className="text-[10px] font-mono text-[#9B6B43] mt-0.5">{voucher.code}</p>
                        </div>
                        <button
                          type="button"
                          disabled={ineligible}
                          onClick={() => handleSelectVoucher(voucher)}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold shrink-0 transition-colors ${
                            ineligible
                              ? 'bg-[#EAE2D6] text-[#9B6B43] cursor-not-allowed'
                              : isApplied
                                ? 'bg-[#C5A059] text-[#4A2E1B] cursor-pointer'
                                : 'bg-[#4A2E1B] text-[#FDFBF7] hover:bg-[#5C3B24] cursor-pointer'
                          }`}
                        >
                          {isApplied ? 'Dipakai' : 'Pakai'}
                        </button>
                      </div>
                      <div className="mt-2 space-y-1 text-[10px] sm:text-[11px] text-[#7A5E4B]">
                        <p>Min. transaksi {formatRupiah(voucher.min_transaction)}</p>
                        <p>Berlaku hingga {formatVoucherValidUntil(voucher.expires_at)}</p>
                        {ineligible && reason && (
                          <p className="font-semibold text-[#4A2E1B]">{reason}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedTermsCode(termsOpen ? null : voucher.code)
                        }
                        className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-[#9B6B43] hover:text-[#4A2E1B] cursor-pointer"
                      >
                        Syarat &amp; Ketentuan
                        {termsOpen ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        )}
                      </button>
                      {termsOpen && (
                        <p className="mt-1.5 text-[10px] leading-relaxed text-[#7A5E4B] whitespace-pre-line">
                          {voucher.terms || voucher.description || 'Syarat dan ketentuan berlaku.'}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Modal>

      <Footer />
    </div>
  );
};
