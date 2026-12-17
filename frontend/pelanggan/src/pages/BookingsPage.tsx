import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  Search,
  SlidersHorizontal,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  MessageCircle,
  BookOpen,
  Calendar,
  Users,
  MapPin,
  QrCode,
  ShieldCheck,
  Star,
  RotateCcw,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { RiseSelect } from '../components/RiseSelect';
import { useBookings } from '../context/BookingContext';
import { formatRupiah, formatShortDate } from '../utils/format';
import { paymentMethodToCode } from '../services/hotelService';
import { openSnapCheckout } from '../services/midtransSnap';
import type { BookingRecord, PaymentStatus } from '../types';

type StatusTab = 'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled';
type PeriodFilter = 'all' | '2026-12' | '2026-11' | '2026-10';
type SortOrder = 'newest' | 'oldest' | 'price_desc' | 'price_asc';

const PERIOD_OPTIONS = [
  { value: 'all', label: 'Semua Waktu (Tahun 2026)' },
  { value: '2026-12', label: 'Desember 2026' },
  { value: '2026-11', label: 'November 2026' },
  { value: '2026-10', label: 'Oktober 2026' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Tanggal Pesan Terbaru' },
  { value: 'oldest', label: 'Tanggal Pesan Terlama' },
  { value: 'price_desc', label: 'Total Harga Tertinggi' },
  { value: 'price_asc', label: 'Total Harga Terendah' },
];

function paymentStatusLabel(status: PaymentStatus): string {
  return {
    pending: 'Menunggu',
    paid: 'Lunas',
    failed: 'Gagal',
    cancelled: 'Dibatalkan',
    expired: 'Kedaluwarsa',
    refunded: 'Dikembalikan',
  }[status];
}

export const BookingsPage: React.FC = () => {
  const { bookings, updateBookingStatus, startPayment, refreshBookings } = useBookings();

  const [activeTab, setActiveTab] = useState<StatusTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [period, setPeriod] = useState<PeriodFilter>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

  const [voucherRecord, setVoucherRecord] = useState<BookingRecord | null>(null);
  const [guideRecord, setGuideRecord] = useState<BookingRecord | null>(null);
  const [paymentNotice, setPaymentNotice] = useState('');
  const [payingReservationId, setPayingReservationId] = useState<number | null>(null);

  const startCheckout = async (item: BookingRecord) => {
    const reservationId = item.reservation.reservation_id;
    if (payingReservationId === reservationId) return;

    setPayingReservationId(reservationId);
    setPaymentNotice('');
    try {
      const result = await startPayment(reservationId, paymentMethodToCode(item.payment.method));
      setPaymentNotice(
        result.message
          || (!result.checkout && result.paymentState === 'pending'
            ? 'Token pembayaran Midtrans belum tersedia. Silakan coba kembali.'
            : ''),
      );
      if (result.checkout?.snap_token) {
        await openSnapCheckout(
          result.checkout,
          (snapshot) => {
            setPaymentNotice(`Status pembayaran dari server: ${snapshot.payment_status}.`);
            void refreshBookings();
          },
          (message) => setPaymentNotice(`${message} Status server tetap menjadi acuan.`),
        );
      }
    } catch (error) {
      setPaymentNotice(error instanceof Error ? error.message : 'Pembayaran belum dapat dimulai.');
    } finally {
      setPayingReservationId(null);
    }
  };

  const counts = useMemo(() => {
    return {
      all: bookings.length,
      pending: bookings.filter((b) => b.reservation.status === 'pending').length,
      confirmed: bookings.filter(
        (b) => b.reservation.status === 'confirmed' || b.reservation.status === 'checked_in',
      ).length,
      completed: bookings.filter((b) => b.reservation.status === 'completed').length,
      cancelled: bookings.filter((b) => b.reservation.status === 'cancelled').length,
    };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const list = bookings.filter((item) => {
      if (activeTab === 'pending' && item.reservation.status !== 'pending') return false;
      if (
        activeTab === 'confirmed' &&
        item.reservation.status !== 'confirmed' &&
        item.reservation.status !== 'checked_in'
      ) {
        return false;
      }
      if (activeTab === 'completed' && item.reservation.status !== 'completed') return false;
      if (activeTab === 'cancelled' && item.reservation.status !== 'cancelled') return false;

      if (period !== 'all' && !item.reservation.check_in.startsWith(period)) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          item.room_type_name.toLowerCase().includes(q) ||
          item.reservation.booking_code.toLowerCase().includes(q) ||
          item.room_category.toLowerCase().includes(q) ||
          item.room_number.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortOrder === 'oldest') {
        return (
          new Date(a.reservation.created_at).getTime() -
          new Date(b.reservation.created_at).getTime()
        );
      }
      if (sortOrder === 'price_desc') {
        return b.reservation.total_price - a.reservation.total_price;
      }
      if (sortOrder === 'price_asc') {
        return a.reservation.total_price - b.reservation.total_price;
      }
      return (
        new Date(b.reservation.created_at).getTime() -
        new Date(a.reservation.created_at).getTime()
      );
    });
  }, [bookings, activeTab, period, searchQuery, sortOrder]);

  const getStatusBadge = (status: BookingRecord['reservation']['status']) => {
    switch (status) {
      case 'confirmed':
      case 'checked_in':
        return {
          label: status === 'checked_in' ? 'Check-In Aktif' : 'Dikonfirmasi',
          classes: 'bg-emerald-700 text-white',
        };
      case 'pending':
        return {
          label: 'Menunggu Pembayaran',
          classes: 'bg-amber-600 text-white',
        };
      case 'completed':
        return {
          label: 'Selesai',
          classes: 'bg-[#4A2E1B] text-[#FDFBF7]',
        };
      case 'cancelled':
        return {
          label: 'Dibatalkan',
          classes: 'bg-stone-600 text-white',
        };
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-[11px] font-semibold tracking-wider uppercase text-[#9B6B43] mb-3">
          <Link to="/" className="hover:text-[#4A2E1B]">
            Beranda
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#4A2E1B]">Riwayat Pemesanan</span>
        </nav>

        {/* Header */}
        <div className="mb-7">
          <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#C5A059]">
            SANCTUARY GUEST FOLIO
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#4A2E1B] mt-1">
            Riwayat Pemesanan &amp; Reservasi Anda
          </h1>
          <p className="text-xs sm:text-sm text-[#7A5E4B] mt-2 max-w-2xl">
            Kelola detail menginap, konfirmasi kedatangan, e-voucher, dan arsip perjalanan
            eksklusif Anda di Rise Hotel &amp; Sanctuary.
          </p>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap gap-2.5 mb-6">
          {(
            [
              { key: 'all', label: 'Semua Reservasi', count: counts.all },
              { key: 'pending', label: 'Menunggu Pembayaran', count: counts.pending },
              { key: 'confirmed', label: 'Dikonfirmasi', count: counts.confirmed },
              { key: 'completed', label: 'Selesai', count: counts.completed },
              { key: 'cancelled', label: 'Dibatalkan', count: counts.cancelled },
            ] as { key: StatusTab; label: string; count: number }[]
          ).map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#4A2E1B] text-[#FDFBF7] shadow-sm'
                    : 'bg-white border border-[#EAE2D6] text-[#4A2E1B] hover:border-[#9B6B43]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    active ? 'bg-[#C5A059] text-[#4A2E1B]' : 'bg-[#F5EFE6] text-[#9B6B43]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search, Period & Sort Bar */}
        <section className="bg-white border border-[#EAE2D6] rounded-2xl p-4 mb-8 grid grid-cols-1 md:grid-cols-12 gap-3 items-center shadow-sm">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#9B6B43] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama akomodasi, tipe kamar, atau ID (#RI-...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6] text-xs sm:text-sm text-[#4A2E1B] placeholder:text-[#9B6B43]/70 focus:outline-none focus:border-[#9B6B43]"
            />
          </div>

          <div className="md:col-span-3 px-3.5 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6]">
            <RiseSelect
              value={period}
              onChange={(v) => setPeriod(v as PeriodFilter)}
              options={PERIOD_OPTIONS}
            />
          </div>

          <div className="md:col-span-3 px-3.5 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6]">
            <RiseSelect
              value={sortOrder}
              onChange={(v) => setSortOrder(v as SortOrder)}
              options={SORT_OPTIONS}
            />
          </div>

          <div className="md:col-span-1 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setActiveTab('all');
                setSearchQuery('');
                setPeriod('all');
                setSortOrder('newest');
              }}
              title="Reset Filter"
              className="w-full md:w-10 h-10 rounded-xl bg-[#4A2E1B] text-[#FDFBF7] flex items-center justify-center hover:bg-[#3A2314] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </section>

        {paymentNotice && (
          <div className="mb-5 rounded-xl border border-[#EAE2D6] bg-white p-4 text-sm text-[#4A2E1B]" aria-live="polite">
            {paymentNotice}
          </div>
        )}

        {/* Reservations List */}
        {filteredBookings.length > 0 ? (
          <div className="space-y-6">
            {filteredBookings.map((item) => {
              const badge = getStatusBadge(item.reservation.status);
              const isReceptionist = item.payment.method === 'Bayar di Resepsionis';

              return (
                <article
                  key={item.reservation.reservation_id}
                  className="bg-white border border-[#EAE2D6] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow grid grid-cols-1 lg:grid-cols-12"
                >
                  {/* Image */}
                  <div className="relative lg:col-span-4 min-h-[220px] bg-[#EFE8DC]">
                    <img
                      src={item.room_image}
                      alt={item.room_type_name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2A190E]/75 via-transparent to-transparent" />
                    <span
                      className={`absolute top-4 left-4 px-3 py-1 rounded-full text-[11px] font-bold ${badge.classes}`}
                    >
                      {badge.label}
                    </span>
                    <div className="absolute bottom-4 left-4 text-[#FDFBF7]">
                      <p className="text-[10px] font-bold tracking-widest uppercase text-[#C5A059]">
                        TIPE PROPERTI
                      </p>
                      <p className="font-serif text-base font-semibold">{item.room_category}</p>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="lg:col-span-8 p-6 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      {/* Meta Row */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded bg-[#F5EFE6] border border-[#EAE2D6] font-mono font-bold text-[#4A2E1B]">
                            {item.reservation.booking_code}
                          </span>
                          <span className="text-[#9B6B43]">•</span>
                          {item.reservation.status === 'pending' ? (
                            <span className="flex items-center gap-1 font-semibold text-amber-700">
                              <Clock className="w-3.5 h-3.5" />
                              {isReceptionist
                                ? 'Pelunasan di meja resepsionis saat check-in'
                                : 'Batas pembayaran maksimal 1 jam'}
                            </span>
                          ) : (
                            <span className="text-[#7A5E4B]">
                              Dipesan {formatShortDate(item.reservation.created_at)} • Unit{' '}
                              <strong className="text-[#4A2E1B]">{item.room_number}</strong>
                            </span>
                          )}
                        </div>

                        {item.reservation.status === 'confirmed' && (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Garansi Kamar Tersedia
                          </span>
                        )}
                        {item.reservation.status === 'completed' && (
                          <span className="inline-flex items-center gap-1 text-[#C5A059] font-semibold">
                            <Star className="w-3.5 h-3.5 fill-[#C5A059]" />
                            5.0 (Layanan Paripurna)
                          </span>
                        )}
                      </div>

                      <div>
                        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#4A2E1B]">
                          {item.room_type_name}
                        </h2>
                        <p className="flex items-center gap-1.5 text-xs text-[#9B6B43] mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-[#C5A059]" />
                          {item.location_note}
                        </p>
                      </div>

                      {/* 3 Info Boxes or Cancelled Refund Box */}
                      {item.reservation.status === 'cancelled' ? (
                        <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-start gap-3">
                          <RotateCcw className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                          <div className="text-xs">
                            <p className="font-bold text-emerald-800">
                              Pengembalian Dana {formatRupiah(item.reservation.total_price)} Selesai
                              Diproses
                            </p>
                            <p className="text-emerald-700 mt-0.5">
                              {item.refund_note ||
                                'Reservasi dibatalkan sesuai Kebijakan Pembatalan Fleksibel 48 Jam.'}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="p-3 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6]">
                            <p className="text-[10px] font-bold uppercase text-[#9B6B43] flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-[#C5A059]" /> Check-In
                            </p>
                            <p className="text-xs sm:text-sm font-bold text-[#4A2E1B] mt-0.5">
                              {formatShortDate(item.reservation.check_in)}
                            </p>
                            <p className="text-[10px] text-[#9B6B43]">Mulai 14:00 WITA</p>
                          </div>
                          <div className="p-3 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6]">
                            <p className="text-[10px] font-bold uppercase text-[#9B6B43] flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-[#C5A059]" /> Check-Out
                            </p>
                            <p className="text-xs sm:text-sm font-bold text-[#4A2E1B] mt-0.5">
                              {formatShortDate(item.reservation.check_out)}
                            </p>
                            <p className="text-[10px] text-[#9B6B43]">Sebelum 12:00 WITA</p>
                          </div>
                          <div className="p-3 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6]">
                            <p className="text-[10px] font-bold uppercase text-[#9B6B43] flex items-center gap-1">
                              <Users className="w-3 h-3 text-[#C5A059]" /> Durasi &amp; Tamu
                            </p>
                            <p className="text-xs sm:text-sm font-bold text-[#4A2E1B] mt-0.5">
                              {item.reservation.total_nights} Malam • {item.reservation.guest_count}{' '}
                              Dewasa
                            </p>
                            <p className="text-[10px] text-[#9B6B43]">1 Unit • {item.room_number}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Footer Row */}
                    <div className="pt-4 border-t border-[#EAE2D6] flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#9B6B43] block">
                          {item.reservation.status === 'pending'
                            ? 'Menunggu Pelunasan'
                            : 'Total Pembayaran'}
                        </span>
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="font-serif text-xl font-bold text-[#4A2E1B]">
                            {formatRupiah(item.reservation.total_price)}
                          </span>
                          <span className="text-xs text-[#7A5E4B]">• {item.payment.method} · {paymentStatusLabel(item.payment.status)}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        {item.reservation.status === 'confirmed' && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setVoucherRecord(item)}
                            >
                              <FileText className="w-3.5 h-3.5" />
                              Lihat E-Voucher
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => setGuideRecord(item)}
                            >
                              Panduan Check-In &amp; Butler
                            </Button>
                          </>
                        )}

                        {item.reservation.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                updateBookingStatus(
                                  item.reservation.reservation_id,
                                  'cancelled',
                                )
                              }
                              className="px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            >
                              Batalkan Reservasi
                            </button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setVoucherRecord(item)}
                            >
                              <FileText className="w-3.5 h-3.5" />
                              Lihat E-Voucher
                            </Button>
                            {!isReceptionist && (
                              <Button
                                variant="primary"
                                size="sm"
                                disabled={payingReservationId === item.reservation.reservation_id}
                                onClick={() => void startCheckout(item)}
                              >
                                {payingReservationId === item.reservation.reservation_id
                                  ? 'Menyiapkan...'
                                  : 'Bayar Sekarang'}
                              </Button>
                            )}
                          </>
                        )}

                        {item.reservation.status === 'completed' && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setVoucherRecord(item)}
                            >
                              <FileText className="w-3.5 h-3.5" />
                              Lihat E-Voucher
                            </Button>
                            <Link to={`/rooms/${item.room_type_id}`}>
                              <Button variant="primary" size="sm">
                                Pesan Lagi Suite Ini
                              </Button>
                            </Link>
                          </>
                        )}

                        {item.reservation.status === 'cancelled' && (
                          <Link to="/rooms">
                            <Button variant="outline" size="sm">
                              Cari Villa Pengganti
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="bg-white border border-[#EAE2D6] rounded-2xl p-12 text-center space-y-3">
            <XCircle className="w-10 h-10 text-[#C5A059] mx-auto" />
            <h3 className="font-serif text-xl font-semibold text-[#4A2E1B]">
              Belum ada reservasi pada kategori ini
            </h3>
            <p className="text-xs sm:text-sm text-[#7A5E4B]">
              Jelajahi koleksi kamar dan vila kami untuk mulai merencanakan liburan Anda.
            </p>
            <Link to="/rooms">
              <Button variant="primary" size="md">
                Jelajahi Pilihan Kamar
              </Button>
            </Link>
          </div>
        )}

        {/* Concierge Priority Banner */}
        <section className="mt-14 bg-gradient-to-r from-[#F7F3EC] to-[#F1E8DA] border border-[#EAE2D6] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#EAE2D6] text-[10px] font-bold tracking-wider uppercase text-[#9B6B43]">
              Layanan Concierge Prioritas 24/7
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#4A2E1B]">
              Butuh Rekomendasi Khusus, Reservasi Rombongan, atau Pengaturan Acara?
            </h2>
            <p className="text-xs text-[#7A5E4B] leading-relaxed">
              Tim kurator hospitality Rise Hotel siap membantu mengatur pengalaman menginap privat,
              dekorasi khusus hari istimewa, atau perubahan jadwal reservasi Anda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a href="tel:+623618902888">
              <Button variant="primary" size="md">
                <MessageCircle className="w-4 h-4" />
                WhatsApp Concierge Prioritas
              </Button>
            </a>
            <Link to="/">
              <Button variant="outline" size="md">
                <BookOpen className="w-4 h-4" />
                Panduan &amp; FAQ Reservasi
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />

      {/* Modal E-Voucher */}
      <Modal
        isOpen={Boolean(voucherRecord)}
        onClose={() => setVoucherRecord(null)}
        title="E-Voucher Resmi RISE HOTEL"
        maxWidthClass="max-w-xl"
      >
        {voucherRecord && (
          <div className="space-y-5">
            <div className="bg-[#4A2E1B] text-[#FDFBF7] rounded-2xl p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#C5A059]">
                  SANCTUARY E-VOUCHER
                </p>
                <p className="font-serif text-2xl font-bold mt-0.5">
                  {voucherRecord.reservation.booking_code}
                </p>
                <p className="text-xs text-[#EFE8DC]/80 mt-0.5">
                  Kode Pembayaran: {voucherRecord.payment.payment_code}
                </p>
              </div>
              <div className="w-16 h-16 rounded-xl bg-white text-[#4A2E1B] flex items-center justify-center shrink-0">
                <QrCode className="w-10 h-10" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-white border border-[#EAE2D6] rounded-xl p-4">
              <div>
                <span className="text-[#9B6B43] block">Nama Tamu</span>
                <strong className="text-[#4A2E1B]">{voucherRecord.guest_name}</strong>
              </div>
              <div>
                <span className="text-[#9B6B43] block">Kontak</span>
                <strong className="text-[#4A2E1B]">{voucherRecord.guest_phone}</strong>
              </div>
              <div className="col-span-2 pt-2 border-t border-[#EAE2D6]">
                <span className="text-[#9B6B43] block">Akomodasi &amp; Nomor Unit</span>
                <strong className="text-sm text-[#4A2E1B]">
                  {voucherRecord.room_type_name} — Unit {voucherRecord.room_number}
                </strong>
              </div>
              <div>
                <span className="text-[#9B6B43] block">Check-In</span>
                <strong className="text-[#4A2E1B]">
                  {formatShortDate(voucherRecord.reservation.check_in)} (14:00)
                </strong>
              </div>
              <div>
                <span className="text-[#9B6B43] block">Check-Out</span>
                <strong className="text-[#4A2E1B]">
                  {formatShortDate(voucherRecord.reservation.check_out)} (12:00)
                </strong>
              </div>
              <div>
                <span className="text-[#9B6B43] block">Metode Pembayaran</span>
                <strong className="text-[#4A2E1B]">{voucherRecord.payment.method}</strong>
              </div>
              <div>
                <span className="text-[#9B6B43] block">Status Pembayaran</span>
                <strong className="text-[#4A2E1B] uppercase">
                  {voucherRecord.payment.status === 'paid' ? 'LUNAS' : 'MENUNGGU PEMBAYARAN'}
                </strong>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs px-1">
              <span className="flex items-center gap-1.5 text-[#7A5E4B]">
                <ShieldCheck className="w-4 h-4 text-[#C5A059]" />
                Tunjukkan E-Voucher ini di meja resepsionis saat check-in.
              </span>
              <Button variant="primary" size="sm" onClick={() => setVoucherRecord(null)}>
                Tutup
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Panduan Check-In & Butler */}
      <Modal
        isOpen={Boolean(guideRecord)}
        onClose={() => setGuideRecord(null)}
        title="Panduan Check-In & Layanan Butler 24 Jam"
        maxWidthClass="max-w-lg"
      >
        {guideRecord && (
          <div className="space-y-4 text-xs text-[#7A5E4B] leading-relaxed">
            <div className="p-4 rounded-xl bg-[#F7F3EC] border border-[#EAE2D6]">
              <p className="font-serif text-base font-semibold text-[#4A2E1B]">
                {guideRecord.room_type_name} ({guideRecord.room_number})
              </p>
              <p className="mt-1">Kode Reservasi: {guideRecord.reservation.booking_code}</p>
            </div>
            <ul className="space-y-2 list-disc pl-4">
              <li>
                <strong>Kedatangan &amp; Penyambutan:</strong> Tiba di Lobby Pavilion utama Jl.
                Cendana No. 88 mulai pukul 14:00 WITA untuk jamu dingin artisanal dan proses
                check-in ekspres.
              </li>
              <li>
                <strong>Butler Pribadi:</strong> Butler Anda siap melayani 24 jam untuk pengaturan
                floating breakfast, aromaterapi kamar, dan antar-jemput area resor.
              </li>
              <li>
                <strong>Preferensi Tercatat:</strong>{' '}
                {guideRecord.preferences.length > 0
                  ? guideRecord.preferences.join(', ')
                  : 'Standar Kenyamanan Rise Sanctuary'}
              </li>
            </ul>
            <div className="flex justify-end pt-2">
              <Button variant="primary" size="sm" onClick={() => setGuideRecord(null)}>
                Mengerti
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
