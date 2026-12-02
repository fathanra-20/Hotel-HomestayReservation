import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  RotateCcw,
  SlidersHorizontal,
  MessageCircle,
  BookOpen,
  ChevronRight,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { RoomCard } from '../components/RoomCard';
import { Button } from '../components/Button';
import { ROOM_TYPES, FACILITIES } from '../data/rooms';

type SortOption = 'rating_desc' | 'price_asc' | 'price_desc';

export const RoomsPage: React.FC = () => {
  const [searchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'all';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [bedFilter, setBedFilter] = useState('all');
  const [minPrice, setMinPrice] = useState('1000000');
  const [maxPrice, setMaxPrice] = useState('5000000');
  const [sortBy, setSortBy] = useState<SortOption>('rating_desc');
  const [selectedFacility, setSelectedFacility] = useState<string>('Semua');

  const popularFacilityChips = [
    'Semua',
    ...FACILITIES.slice(0, 6).map((f) => f.name),
  ];

  const handleReset = () => {
    setQuery('');
    setCategory('all');
    setBedFilter('all');
    setMinPrice('1000000');
    setMaxPrice('5000000');
    setSortBy('rating_desc');
    setSelectedFacility('Semua');
  };

  const filteredRooms = useMemo(() => {
    const min = Number(minPrice) || 0;
    const max = Number(maxPrice) || Infinity;

    const result = ROOM_TYPES.filter((room) => {
      if (query.trim()) {
        const q = query.toLowerCase();
        const matchText =
          room.name.toLowerCase().includes(q) ||
          room.description.toLowerCase().includes(q) ||
          room.category.toLowerCase().includes(q);
        if (!matchText) return false;
      }

      if (category !== 'all' && room.category !== category) {
        return false;
      }

      if (bedFilter !== 'all') {
        if (!room.bed_type.toLowerCase().includes(bedFilter.toLowerCase())) {
          return false;
        }
      }

      if (room.price < min || room.price > max) {
        return false;
      }

      if (selectedFacility !== 'Semua') {
        const hasFac = room.facilities.some((f) => f.name === selectedFacility);
        if (!hasFac) return false;
      }

      return true;
    });

    return [...result].sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      return b.rating - a.rating;
    });
  }, [query, category, bedFilter, minPrice, maxPrice, selectedFacility, sortBy]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#9B6B43] mb-4">
          <Link to="/" className="hover:text-[#4A2E1B] transition-colors">
            Beranda
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-[#4A2E1B]">Pilihan Kamar</span>
        </nav>

        {/* Header */}
        <div className="mb-8">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#4A2E1B]">
            Pilihan Kamar &amp; Tipe Akomodasi
          </h1>
          <p className="text-xs sm:text-sm text-[#7A5E4B] mt-2 max-w-2xl leading-relaxed">
            Temukan koleksi suite mewah, private pool villa, dan sanctum penthouse otentik Rise
            Hotel dengan kurasi kenyamanan terbaik dan konfirmasi instan.
          </p>
        </div>

        {/* Filter Card */}
        <section className="bg-white border border-[#EAE2D6] rounded-2xl p-4 sm:p-6 shadow-sm mb-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
            {/* Search */}
            <div className="lg:col-span-3 relative">
              <Search className="w-4 h-4 text-[#9B6B43] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari tipe kamar, suite..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6] text-xs sm:text-sm text-[#4A2E1B] placeholder:text-[#9B6B43]/70 focus:outline-none focus:border-[#9B6B43]"
              />
            </div>

            {/* Kategori */}
            <div className="lg:col-span-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6] text-xs sm:text-sm text-[#4A2E1B] focus:outline-none focus:border-[#9B6B43] cursor-pointer"
              >
                <option value="all">Semua Kategori &amp; View</option>
                <option value="Private Villa">Private Villa</option>
                <option value="Oceanfront Suite">Oceanfront Suite</option>
                <option value="Royal Penthouse">Royal Penthouse</option>
                <option value="Deluxe Suite">Deluxe Suite</option>
              </select>
            </div>

            {/* Tipe Ranjang */}
            <div className="lg:col-span-2">
              <select
                value={bedFilter}
                onChange={(e) => setBedFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6] text-xs sm:text-sm text-[#4A2E1B] focus:outline-none focus:border-[#9B6B43] cursor-pointer"
              >
                <option value="all">Semua Tipe Ranjang</option>
                <option value="King">King Bed</option>
                <option value="Twin">Twin / King</option>
              </select>
            </div>

            {/* Price Range */}
            <div className="lg:col-span-3 flex items-center gap-2">
              <div className="flex-1 relative">
                <span className="text-[11px] font-semibold text-[#9B6B43] absolute left-3 top-1/2 -translate-y-1/2">
                  Rp
                </span>
                <input
                  type="number"
                  min={0}
                  step={100000}
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  aria-label="Harga minimum"
                  className="w-full pl-8 pr-2 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6] text-xs sm:text-sm text-[#4A2E1B] focus:outline-none focus:border-[#9B6B43]"
                />
              </div>
              <span className="text-xs text-[#9B6B43]">-</span>
              <div className="flex-1 relative">
                <span className="text-[11px] font-semibold text-[#9B6B43] absolute left-3 top-1/2 -translate-y-1/2">
                  Rp
                </span>
                <input
                  type="number"
                  min={0}
                  step={100000}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  aria-label="Harga maksimum"
                  className="w-full pl-8 pr-2 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6] text-xs sm:text-sm text-[#4A2E1B] focus:outline-none focus:border-[#9B6B43]"
                />
              </div>
            </div>

            {/* Sort */}
            <div className="lg:col-span-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6] text-xs sm:text-sm text-[#4A2E1B] focus:outline-none focus:border-[#9B6B43] cursor-pointer"
              >
                <option value="rating_desc">Rating tertinggi (4.9+)</option>
                <option value="price_asc">Harga terendah</option>
                <option value="price_desc">Harga tertinggi</option>
              </select>
            </div>
          </div>

          {/* Facilities Chips + Actions */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-2 border-t border-[#EAE2D6]/70">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold tracking-wider uppercase text-[#9B6B43] mr-1">
                Fasilitas Populer:
              </span>
              {popularFacilityChips.map((chip) => {
                const active = selectedFacility === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setSelectedFacility(chip)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-[#4A2E1B] text-[#FDFBF7]'
                        : 'bg-[#FDFBF7] border border-[#EAE2D6] text-[#7A5E4B] hover:border-[#9B6B43]'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 shrink-0 self-end lg:self-auto">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A5E4B] hover:text-[#4A2E1B] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Filter
              </button>
              <Button variant="primary" size="sm" type="button">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Terapkan Filter
              </Button>
            </div>
          </div>
        </section>

        {/* Results Count */}
        <div className="flex items-center gap-2 text-xs text-[#7A5E4B] mb-5">
          <span className="w-2 h-2 rounded-full bg-[#C5A059]" />
          <span>
            Menampilkan <strong className="text-[#4A2E1B]">{filteredRooms.length}</strong> dari{' '}
            <strong className="text-[#4A2E1B]">{ROOM_TYPES.length}</strong> koleksi suite &amp;
            vila eksklusif Rise Hotel
          </span>
        </div>

        {/* Room List */}
        {filteredRooms.length > 0 ? (
          <div className="space-y-6">
            {filteredRooms.map((room) => (
              <RoomCard key={room.room_type_id} room={room} variant="horizontal" />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#EAE2D6] rounded-2xl p-12 text-center space-y-3">
            <h3 className="font-serif text-xl font-semibold text-[#4A2E1B]">
              Tidak ada kamar yang sesuai dengan filter Anda
            </h3>
            <p className="text-xs sm:text-sm text-[#7A5E4B]">
              Coba sesuaikan rentang harga atau reset filter untuk melihat seluruh koleksi suite kami.
            </p>
            <Button variant="outline" size="md" onClick={handleReset}>
              Reset Semua Filter
            </Button>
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
              dekorasi khusus hari istimewa, katering pribadi, atau pengaturan transfer helipad &amp;
              limosin.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a href="tel:+62 12345678">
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
    </div>
  );
};
