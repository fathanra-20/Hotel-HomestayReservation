import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronRight,
  Share2,
  Heart,
  Star,
  MapPin,
  Maximize2,
  BedDouble,
  Users,
  Wind,
  Waves,
  Bell,
  Bath,
  Utensils,
  Coffee,
  Wifi,
  Sun,
  Calendar,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Images,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { RoomCard } from '../components/RoomCard';
import { ROOM_TYPES } from '../data/rooms';
import { formatRupiah, calculateNights, calculateTaxAndService, formatShortDate } from '../utils/format';

const iconMap: Record<string, React.FC<{ className?: string }>> = {
  Waves,
  Bell,
  Bath,
  Utensils,
  Coffee,
  Wifi,
  Sun,
};

export const RoomDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const room = useMemo(
    () => ROOM_TYPES.find((r) => String(r.room_type_id) === id) || ROOM_TYPES[0],
    [id],
  );

  const [checkIn, setCheckIn] = useState('2026-12-14');
  const [checkOut, setCheckOut] = useState('2026-12-17');
  const [guests, setGuests] = useState(2);
  const [selectedRoomUnitId, setSelectedRoomUnitId] = useState<number>(
    room.rooms.find((u) => u.status === 'available')?.room_id || room.rooms[0]?.room_id || 1,
  );
  const [saved, setSaved] = useState(false);
  const [sharedToast, setSharedToast] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  const nights = calculateNights(checkIn, checkOut);
  const subtotal = room.price * nights;
  const taxAndService = calculateTaxAndService(subtotal, 0.11);
  const totalPayment = subtotal + taxAndService;

  const selectedUnit =
    room.rooms.find((u) => u.room_id === selectedRoomUnitId) || room.rooms[0];

  const similarRooms = ROOM_TYPES.filter((r) => r.room_type_id !== room.room_type_id).slice(0, 2);

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setSharedToast(true);
    setTimeout(() => setSharedToast(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Top Breadcrumb & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <nav className="flex items-center gap-2 text-xs text-[#9B6B43]">
            <Link to="/" className="hover:text-[#4A2E1B] transition-colors">
              Beranda
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to="/rooms" className="hover:text-[#4A2E1B] transition-colors">
              Pilihan Kamar
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-[#4A2E1B] truncate max-w-[200px] sm:max-w-none">
              {room.name}
            </span>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#EAE2D6] text-xs font-medium text-[#4A2E1B] hover:bg-[#F7F3EC] transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              {sharedToast ? 'Tautan Disalin' : 'Bagikan'}
            </button>
            <button
              type="button"
              onClick={() => setSaved((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                saved
                  ? 'bg-[#4A2E1B] text-[#FDFBF7] border-[#4A2E1B]'
                  : 'bg-white text-[#4A2E1B] border-[#EAE2D6] hover:bg-[#F7F3EC]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-[#C5A059] text-[#C5A059]' : ''}`} />
              {saved ? 'Tersimpan' : 'Simpan'}
            </button>
          </div>
        </div>

        {/* Title & Rating */}
        <div className="mb-6">
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            {room.badge_label && <Badge variant="gold">{room.badge_label}</Badge>}
            <span className="text-xs text-[#9B6B43]">•</span>
            <div className="flex items-center gap-1 text-xs text-[#4A2E1B]">
              <Star className="w-3.5 h-3.5 fill-[#C5A059] text-[#C5A059]" />
              <span className="font-bold">{room.rating.toFixed(2)}</span>
              <span className="text-[#9B6B43]">({room.review_count} ulasan tamu terverifikasi)</span>
            </div>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#4A2E1B] leading-tight">
            {room.name}
          </h1>
          <p className="flex items-center gap-1.5 text-xs sm:text-sm text-[#9B6B43] mt-1.5">
            <MapPin className="w-4 h-4 text-[#C5A059]" />
            {room.location_note}
          </p>
        </div>

        {/* Asymmetric Photo Gallery */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 mb-6">
          <div className="lg:col-span-8 relative h-[300px] sm:h-[420px] rounded-2xl overflow-hidden bg-[#EFE8DC] group">
            <img
              src={room.gallery[0]?.url || room.image}
              alt={room.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2A190E]/75 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-[#FDFBF7]">
              <Badge variant="dark" className="mb-2">
                {room.wing}
              </Badge>
              <p className="font-serif text-lg sm:text-2xl font-medium">
                {room.gallery[0]?.caption || room.tagline}
              </p>
            </div>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3">
            <div className="relative h-[160px] lg:h-[204px] rounded-2xl overflow-hidden bg-[#EFE8DC] group">
              <img
                src={room.gallery[1]?.url || room.image}
                alt={room.gallery[1]?.caption || 'Paviliun'}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2A190E]/65 via-transparent to-transparent" />
              <span className="absolute bottom-3 left-3 text-xs font-medium text-white">
                {room.gallery[1]?.caption || 'Paviliun Terbuka'}
              </span>
            </div>

            <div className="relative h-[160px] lg:h-[204px] rounded-2xl overflow-hidden bg-[#EFE8DC] group">
              <img
                src={room.gallery[2]?.url || room.image}
                alt={room.gallery[2]?.caption || 'Interior'}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2A190E]/65 via-transparent to-transparent" />
              <span className="absolute bottom-3 left-3 text-xs font-medium text-white">
                {room.gallery[2]?.caption || 'Peraduan Senja'}
              </span>
              <button
                type="button"
                onClick={() => setGalleryOpen(true)}
                className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-white/95 text-[#4A2E1B] text-[11px] font-semibold flex items-center gap-1.5 shadow-sm hover:bg-white transition-colors cursor-pointer"
              >
                <Images className="w-3.5 h-3.5" />
                Lihat Semua Foto ({room.gallery.length})
              </button>
            </div>
          </div>
        </div>

        {/* 4 Spec Boxes */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
          {[
            { icon: Maximize2, label: 'LUAS SUITE', value: `${room.area_sqm} m²` },
            { icon: BedDouble, label: 'RANJANG', value: room.bed_type },
            { icon: Users, label: 'KAPASITAS', value: `1 - ${room.capacity} Tamu` },
            { icon: Wind, label: 'UDARA SEGAR', value: room.smoking_policy },
          ].map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="bg-white border border-[#EAE2D6] rounded-xl px-4 py-3.5 flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-lg bg-[#F5EFE6] text-[#C5A059] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold tracking-wider uppercase text-[#9B6B43]">
                  {label}
                </p>
                <p className="text-xs sm:text-sm font-bold text-[#4A2E1B]">{value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Main Content + Sticky Booking Widget */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column */}
          <div className="lg:col-span-8 space-y-10">
            {/* Story */}
            <section className="space-y-3">
              <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#C5A059]">
                — TENTANG SUAKA ANDA
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#4A2E1B]">
                {room.story_title}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-[#7A5E4B] leading-relaxed">
                {room.story_paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </section>

            {/* Facilities */}
            <section className="space-y-4 pt-4 border-t border-[#EAE2D6]">
              <div>
                <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#C5A059]">
                  — FASILITAS TERPILIH
                </p>
                <h2 className="font-serif text-2xl font-semibold text-[#4A2E1B] mt-1">
                  Keistimewaan Eksklusif Suaka
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {room.facilities.map((fac) => {
                  const Icon = iconMap[fac.icon] || Waves;
                  return (
                    <div
                      key={fac.facility_id}
                      className="flex items-start gap-3.5 p-3.5 rounded-xl bg-white border border-[#EAE2D6]"
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#F5EFE6] text-[#C5A059] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-bold text-[#4A2E1B]">{fac.name}</h3>
                        <p className="text-[11px] text-[#7A5E4B] mt-0.5 leading-relaxed">
                          {fac.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Unit Kamar Tersedia (aligned with ROOMS table in ERD) */}
            <section className="space-y-3 pt-4 border-t border-[#EAE2D6]">
              <div>
                <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#C5A059]">
                  — KETERSEDIAAN UNIT KAMAR
                </p>
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#4A2E1B] mt-1">
                  Pilih Nomor Unit Kamar
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {room.rooms.map((unit) => {
                  const isAvailable = unit.status === 'available';
                  const isSelected = selectedRoomUnitId === unit.room_id;
                  return (
                    <button
                      key={unit.room_id}
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => setSelectedRoomUnitId(unit.room_id)}
                      className={`p-3.5 rounded-xl border text-left transition-all ${
                        !isAvailable
                          ? 'bg-[#F5EFE6]/50 border-[#EAE2D6] opacity-55 cursor-not-allowed'
                          : isSelected
                            ? 'bg-[#4A2E1B] text-[#FDFBF7] border-[#4A2E1B] shadow-sm cursor-pointer'
                            : 'bg-white border-[#EAE2D6] hover:border-[#9B6B43] cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-xs font-bold ${
                            isSelected ? 'text-[#C5A059]' : 'text-[#4A2E1B]'
                          }`}
                        >
                          {unit.room_number}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                            isAvailable
                              ? isSelected
                                ? 'bg-[#C5A059] text-[#4A2E1B]'
                                : 'bg-emerald-50 text-emerald-700'
                              : 'bg-stone-200 text-stone-600'
                          }`}
                        >
                          {isAvailable ? 'Tersedia' : 'Terisi'}
                        </span>
                      </div>
                      <p
                        className={`text-xs mt-1 ${
                          isSelected ? 'text-[#EFE8DC]' : 'text-[#7A5E4B]'
                        }`}
                      >
                        {unit.name}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Ketentuan & Informasi Menginap */}
            <section className="bg-[#F7F3EC] border border-[#EAE2D6] rounded-2xl p-6 space-y-4">
              <h2 className="font-serif text-xl font-semibold text-[#4A2E1B]">
                Ketentuan &amp; Informasi Menginap
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <p className="text-[10px] font-bold tracking-wider uppercase text-[#9B6B43]">
                    WAKTU CHECK-IN
                  </p>
                  <p className="font-serif text-lg font-bold text-[#4A2E1B] mt-1">14:00</p>
                  <p className="text-[11px] text-[#7A5E4B] mt-1 leading-relaxed">
                    Penyambutan dengan jamu dingin artisanal &amp; handuk segar beraroma serai.
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold tracking-wider uppercase text-[#9B6B43]">
                    WAKTU CHECK-OUT
                  </p>
                  <p className="font-serif text-lg font-bold text-[#4A2E1B] mt-1">12:00</p>
                  <p className="text-[11px] text-[#7A5E4B] mt-1 leading-relaxed">
                    Opsi late check-out lambat gratis hingga 14:00 berdasarkan ketersediaan villa.
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold tracking-wider uppercase text-[#9B6B43]">
                    FLEKSIBILITAS PEMBATALAN
                  </p>
                  <p className="font-serif text-lg font-bold text-[#4A2E1B] mt-1">Gratis 48 Jam</p>
                  <p className="text-[11px] text-[#7A5E4B] mt-1 leading-relaxed">
                    Pengembalian dana 100% apabila dibatalkan sebelum 48 jam waktu kedatangan.
                  </p>
                </div>
              </div>
            </section>

            {/* Ulasan Terverifikasi */}
            <section className="space-y-5 pt-4 border-t border-[#EAE2D6]">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#C5A059]">
                    — ULASAN TERVERIFIKASI
                  </p>
                  <h2 className="font-serif text-2xl font-semibold text-[#4A2E1B] mt-1">
                    Kisah Pengalaman Tamu
                  </h2>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-serif text-3xl font-bold text-[#4A2E1B]">
                    {room.rating.toFixed(2)}
                  </span>
                  <span className="text-xs text-[#9B6B43]">/ 5.0 ({room.review_count} ulasan)</span>
                </div>
              </div>

              {/* Sub-rating bars */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-white border border-[#EAE2D6] rounded-xl p-4">
                {room.sub_ratings.map((sr) => (
                  <div key={sr.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#7A5E4B]">{sr.label}</span>
                      <span className="font-bold text-[#4A2E1B]">{sr.score.toFixed(1)}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#F5EFE6] overflow-hidden">
                      <div
                        className="h-full bg-[#4A2E1B] rounded-full"
                        style={{ width: `${(sr.score / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Reviews */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {room.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-white border border-[#EAE2D6] rounded-2xl p-5 flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-full bg-[#F5EFE6] flex items-center justify-center text-xs font-bold text-[#4A2E1B]">
                            {rev.initials}
                          </span>
                          <div>
                            <p className="text-xs font-bold text-[#4A2E1B]">{rev.author}</p>
                            <p className="text-[10px] text-[#9B6B43]">
                              {rev.origin} • {rev.stay_duration}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-0.5 text-[#C5A059]">
                          {[...Array(rev.rating)].map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-[#C5A059]" />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs italic text-[#7A5E4B] mt-3 leading-relaxed">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    </div>
                    <p className="text-[10px] text-[#9B6B43]">{rev.date_label}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Sticky Booking Widget */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-white border border-[#EAE2D6] rounded-2xl p-6 shadow-lg space-y-5">
              <div>
                <p className="text-[10px] font-bold tracking-wider uppercase text-[#9B6B43]">
                  TARIF KAMAR EKSKLUSIF
                </p>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="font-serif text-2xl sm:text-3xl font-bold text-[#4A2E1B]">
                    {formatRupiah(room.price)}
                  </span>
                  <span className="text-xs text-[#9B6B43]">/ malam</span>
                </div>
              </div>

              {/* Date Pickers */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-2.5 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6]">
                  <label className="flex items-center gap-1 text-[10px] font-bold uppercase text-[#9B6B43]">
                    <Calendar className="w-3 h-3 text-[#C5A059]" /> Check-In
                  </label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full mt-1 text-xs font-semibold text-[#4A2E1B] bg-transparent focus:outline-none"
                  />
                </div>
                <div className="p-2.5 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6]">
                  <label className="flex items-center gap-1 text-[10px] font-bold uppercase text-[#9B6B43]">
                    <Calendar className="w-3 h-3 text-[#C5A059]" /> Check-Out
                  </label>
                  <input
                    type="date"
                    value={checkOut}
                    min={checkIn}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full mt-1 text-xs font-semibold text-[#4A2E1B] bg-transparent focus:outline-none"
                  />
                </div>
              </div>

              {/* Duration & Guest Summary */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="px-3 py-2 rounded-xl bg-[#F7F3EC] border border-[#EAE2D6] text-xs font-medium text-[#4A2E1B]">
                  Durasi: <strong>{nights} Malam</strong>
                </div>
                <div className="px-3 py-2 rounded-xl bg-[#F7F3EC] border border-[#EAE2D6] flex items-center justify-between text-xs font-medium text-[#4A2E1B]">
                  <span>Tamu:</span>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="bg-transparent font-bold focus:outline-none cursor-pointer"
                  >
                    {Array.from({ length: room.capacity }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n} Dewasa
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-2.5 pt-3 border-t border-[#EAE2D6] text-xs">
                <div className="flex items-center justify-between text-[#7A5E4B]">
                  <span>
                    {formatRupiah(room.price)} x {nights} malam
                  </span>
                  <span className="font-semibold text-[#4A2E1B]">{formatRupiah(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-[#7A5E4B]">
                  <span>Butler 24 Jam &amp; Teh Sore</span>
                  <span className="font-semibold text-emerald-700">Gratis</span>
                </div>
                <div className="flex items-center justify-between text-[#7A5E4B]">
                  <span>Pajak &amp; Biaya Resor (11%)</span>
                  <span className="font-semibold text-[#4A2E1B]">
                    {formatRupiah(taxAndService)}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#EAE2D6] flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-[#4A2E1B]">Total Pembayaran</p>
                </div>
                <p className="font-serif text-xl sm:text-2xl font-bold text-[#4A2E1B]">
                  {formatRupiah(totalPayment)}
                </p>
              </div>

              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={() => setBookingModalOpen(true)}
              >
                Lanjutkan Pemesanan
                <ArrowRight className="w-4 h-4" />
              </Button>

              <div className="space-y-1.5 pt-1 text-[11px] text-[#9B6B43]">
                <p className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059]" />
                  Konfirmasi Cepat &amp; Voucher Digital
                </p>
                <p className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" />
                  Jaminan Tarif Terbaik Resmi Rise Hotel
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* Similar Rooms */}
        <section className="mt-16 pt-10 border-t border-[#EAE2D6]">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#C5A059]">
                — KOLEKSI ALTERNATIF
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#4A2E1B] mt-1">
                Pilihan Kamar &amp; Villa Serupa
              </h2>
            </div>
            <Link
              to="/rooms"
              className="text-xs font-semibold text-[#9B6B43] hover:text-[#4A2E1B] inline-flex items-center gap-1"
            >
              Jelajahi Seluruh {ROOM_TYPES.length} Tipe Suite
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {similarRooms.map((item) => (
              <RoomCard key={item.room_type_id} room={item} variant="compact" />
            ))}
          </div>
        </section>
      </main>

      <Footer />

      {/* Gallery Modal */}
      <Modal
        isOpen={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        title={`Galeri Foto — ${room.name}`}
        maxWidthClass="max-w-3xl"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {room.gallery.map((photo, idx) => (
            <div key={idx} className="rounded-xl overflow-hidden border border-[#EAE2D6] bg-white">
              <img src={photo.url} alt={photo.caption} className="w-full h-56 object-cover" />
              <p className="px-3.5 py-2.5 text-xs font-medium text-[#4A2E1B]">{photo.caption}</p>
            </div>
          ))}
        </div>
      </Modal>

      {/* Reservation Preview Modal (aligned with RESERVATIONS ERD) */}
      <Modal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        title="Ringkasan Reservasi Kamar"
        maxWidthClass="max-w-lg"
      >
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="p-4 rounded-xl bg-[#F7F3EC] border border-[#EAE2D6] space-y-2">
            <p className="font-serif text-lg font-semibold text-[#4A2E1B]">{room.name}</p>
            <p className="text-xs text-[#7A5E4B]">
              Unit Kamar: <strong>{selectedUnit?.room_number}</strong> ({selectedUnit?.name})
            </p>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#EAE2D6] text-xs">
              <div>
                <span className="text-[#9B6B43] block">Check-In</span>
                <strong className="text-[#4A2E1B]">{formatShortDate(checkIn)}</strong>
              </div>
              <div>
                <span className="text-[#9B6B43] block">Check-Out</span>
                <strong className="text-[#4A2E1B]">{formatShortDate(checkOut)}</strong>
              </div>
              <div>
                <span className="text-[#9B6B43] block">Total Malam</span>
                <strong className="text-[#4A2E1B]">{nights} Malam</strong>
              </div>
              <div>
                <span className="text-[#9B6B43] block">Jumlah Tamu</span>
                <strong className="text-[#4A2E1B]">{guests} Tamu</strong>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between px-1">
            <span className="text-[#7A5E4B]">Total Estimasi (termasuk pajak 11%)</span>
            <span className="font-serif text-xl font-bold text-[#4A2E1B]">
              {formatRupiah(totalPayment)}
            </span>
          </div>

          <p className="text-[11px] text-[#9B6B43] leading-relaxed">
            Halaman Checkout &amp; Riwayat Pemesanan akan diintegrasikan pada tahap berikutnya.
            Detail reservasi di atas sudah siap dipetakan ke tabel <code>RESERVATIONS</code> &amp;{' '}
            <code>PAYMENTS</code>.
          </p>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setBookingModalOpen(false)}>
              Tutup
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
