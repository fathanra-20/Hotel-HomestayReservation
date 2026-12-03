import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Star,
  Waves,
  Sparkles,
  Utensils,
  Umbrella,
  Copy,
  Check,
  ChevronDown,
  Phone,
  Award,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { SearchBar } from '../components/SearchBar';
import { RoomCard } from '../components/RoomCard';
import { Button } from '../components/Button';
import { ROOM_TYPES, FEATURED_TESTIMONIALS } from '../data/rooms';
import { FAQ_ITEMS } from '../data/faq';

type HomeFilterTab = 'Semua' | 'Suite Eksklusif' | 'Private Villa' | 'Royal Penthouse';

export const HomePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<HomeFilterTab>('Semua');
  const [copiedCode, setCopiedCode] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<number | null>(1);

  const filteredRooms = ROOM_TYPES.filter((room) => {
    if (activeTab === 'Semua') return true;
    if (activeTab === 'Suite Eksklusif') {
      return room.category === 'Oceanfront Suite' || room.category === 'Deluxe Suite';
    }
    return room.category === activeTab;
  }).slice(0, 3);

  const handleCopyPromo = () => {
    navigator.clipboard?.writeText('RISELUXURY').catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative">
        <div className="relative h-[520px] sm:h-[580px] overflow-hidden bg-[#2A190E]">
          <img
            src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1800&q=80"
            alt="Rise Hotel Sanctuary"
            className="absolute inset-0 w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2A190E]/90 via-[#2A190E]/60 to-transparent" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-center pb-14">
            <div className="max-w-2xl space-y-5">
              <h1 className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-semibold text-[#FDFBF7] leading-[1.15]">
                Sentuhan Ketenangan &amp; Kemewahan Tak Tertandingi di{' '}
                <span className="italic text-[#C5A059] font-normal">Rise Hotel</span>
              </h1>
              <p className="text-sm sm:text-base text-[#EFE8DC]/90 leading-relaxed max-w-xl">
                Menghadirkan harmoni arsitektur artisanal hangat, panorama alam tropis memukau, dan
                keramahtamahan murni khas Indonesia untuk jiwa yang mendambakan jeda sejati.
              </p>
              <div className="pt-2">
                <Link to="/rooms">
                  <Button variant="secondary" size="lg" className="uppercase tracking-wider text-xs">
                    Jelajahi Suite Kami
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Floating SearchBar */}
        <div className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-14">
          <SearchBar />
        </div>
      </section>

      {/* AKOMODASI PILIHAN */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#C5A059]">
              AKOMODASI PILIHAN
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#4A2E1B] mt-1.5">
              Pilihan Kamar &amp; Suite Paling Diminati
            </h2>
            <p className="text-xs sm:text-sm text-[#7A5E4B] mt-2 max-w-xl">
              Didesain dengan sentuhan kayu jati gelap, pencahayaan alami lembut, dan balkon privat
              yang menatap langsung ke panorama tenang.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['Semua', 'Suite Eksklusif', 'Private Villa', 'Royal Penthouse'] as HomeFilterTab[]).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    activeTab === tab
                      ? 'bg-[#4A2E1B] text-[#FDFBF7] shadow-sm'
                      : 'bg-white border border-[#EAE2D6] text-[#7A5E4B] hover:border-[#9B6B43] hover:text-[#4A2E1B]'
                  }`}
                >
                  {tab}
                </button>
              ),
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRooms.map((room) => (
            <RoomCard key={room.room_type_id} room={room} variant="grid" />
          ))}
        </div>
      </section>

      {/* KISAH KAMI & FILOSOFI */}
      <section className="bg-[#F7F3EC]/60 border-y border-[#EAE2D6] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 relative">
            <div className="rounded-3xl overflow-hidden shadow-xl border border-[#EAE2D6] aspect-[4/3]">
              <img
                src="https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80"
                alt="Filosofi Rise Hotel"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 right-4 sm:right-8 bg-white border border-[#EAE2D6] rounded-2xl shadow-lg px-5 py-3.5 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#F5EFE6] flex items-center justify-center text-[#C5A059]">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <p className="font-serif text-base font-bold text-[#4A2E1B]">5-Star</p>
                <p className="text-[10px] font-semibold tracking-wider uppercase text-[#9B6B43]">
                  SANCTUARY AWARD WINNER
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#C5A059]">
              KISAH KAMI &amp; FILOSOFI
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#4A2E1B] leading-tight">
              Keunggulan dalam Setiap Detik Menginap
            </h2>
            <p className="text-sm text-[#7A5E4B] leading-relaxed">
              Lahir dari apresiasi mendalam terhadap keasrian lanskap Nusantara, Rise Hotel
              dirancang sebagai suaka yang menyegarkan jiwa. Kami memadukan batuan travertine, kayu
              cendana aromatik, dan kerajinan tangan lokal dengan gaya hidup modern yang menenangkan.
            </p>
            <p className="text-sm text-[#7A5E4B] leading-relaxed">
              Disini, kemewahan sejati bukanlah gemerlap berlebihan, melainkan ketenangan yang tulus,
              layanan yang tulus dari hati, dan perhatian menyeluruh atas setiap detail kenyamanan
              Anda.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
              {[
                { value: '99.4%', label: 'Kepuasan Tamu' },
                { value: '4', label: 'Kategori Eksklusif' },
                { value: '100%', label: 'Organik & Alami' },
                { value: '24/7', label: 'Butler Service' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white border border-[#EAE2D6] rounded-xl p-3.5 text-center"
                >
                  <p className="font-serif text-xl sm:text-2xl font-bold text-[#4A2E1B]">
                    {stat.value}
                  </p>
                  <p className="text-[11px] text-[#9B6B43] mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FASILITAS BERKELAS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#C5A059]">
            PENGALAMAN ISTIMEWA
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#4A2E1B] mt-1.5">
            Fasilitas Berkelas
          </h2>
          <p className="text-xs sm:text-sm text-[#7A5E4B] mt-2">
            Setiap sudut dirancang untuk memanjakan tubuh, menyegarkan pikiran, dan memperkaya
            kebahagiaan liburan Anda.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: Waves,
              title: 'Infinity Pool & Sunset Lounge',
              desc: 'Kolam renang tanpa pinggir yang membentang ke cakrawala laut, dilengkapi cabana privat dan sajian koktail senja.',
            },
            {
              icon: Sparkles,
              title: 'The Rise Spa & Wellness',
              desc: 'Terapi penyembuhan holistik dengan rempah Nusantara, aromaterapi garam laut, dan ruang pijat terbuka.',
            },
            {
              icon: Utensils,
              title: 'Signature Fine Dining',
              desc: 'Sajian gastronomi autentik yang memadukan bahan organik lokal dengan teknik kuliner modern pilihan chef ternama.',
            },
            {
              icon: Umbrella,
              title: 'Private Beach & Cabana',
              desc: 'Akses eksklusif ke pantai pasir putih privat dengan layanan antar minuman, handuk dingin, dan perlengkapan snorkeling.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white border border-[#EAE2D6] rounded-2xl p-6 hover:shadow-md transition-shadow"
              >
                <div className="w-10 h-10 rounded-xl bg-[#F5EFE6] text-[#C5A059] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#4A2E1B] leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-[#7A5E4B] mt-2 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* BANNER PROMO / VOUCHER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 w-full">
        <div className="bg-[#4A2E1B] rounded-3xl p-8 sm:p-12 text-[#FDFBF7] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 shadow-xl relative overflow-hidden">
          <div className="max-w-xl space-y-3 relative z-10">
            <span className="inline-block px-3 py-1 rounded-full bg-[#C5A059]/20 text-[#C5A059] text-[10px] font-bold tracking-widest uppercase">
              Penawaran Terbatas
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-semibold leading-tight">
              Romantic Sanctuary &amp; Early Bird Diskon 25%
            </h2>
            <p className="text-xs sm:text-sm text-[#EFE8DC]/85 leading-relaxed">
              Rencanakan pelarian romantis atau liburan akhir pekan lebih awal. Nikmati potongan
              langsung 25%, complimentary champagne saat check-in, dan pijat 60 menit gratis untuk
              pasangan.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopyPromo}
                className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#3A2314] border border-[#9B6B43]/50 hover:border-[#C5A059] transition-colors cursor-pointer"
              >
                <span className="text-[10px] uppercase tracking-wider text-[#C5A059]">
                  KODE PROMO
                </span>
                <span className="font-mono text-sm font-bold tracking-widest text-white">
                  RISELUXURY
                </span>
                {copiedCode ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4 text-[#C5A059]" />
                )}
              </button>
              <span className="text-[11px] text-[#EFE8DC]/70">
                {copiedCode
                  ? 'Kode promo berhasil disalin!'
                  : 'Berlaku untuk pemesanan sebelum 31 Desember 2026'}
              </span>
            </div>
          </div>

          <div className="relative z-10 shrink-0">
            <Link to="/rooms">
              <Button variant="secondary" size="lg" className="uppercase tracking-wider text-xs">
                Klaim Promo Sekarang
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* TESTIMONIAL & FAQ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Testimonials */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#C5A059]">
                REPUTASI TAMU
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#4A2E1B] mt-1">
                Kesan Pengalaman Menginap
              </h2>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center gap-0.5 text-[#C5A059]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-[#C5A059]" />
                  ))}
                </div>
                <span className="text-xs font-bold text-[#4A2E1B]">4.98</span>
                <span className="text-xs text-[#9B6B43]">dari 1.480+ ulasan independen</span>
              </div>
            </div>

            <div className="space-y-4">
              {FEATURED_TESTIMONIALS.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-[#EAE2D6] rounded-2xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#F5EFE6] border border-[#EAE2D6] flex items-center justify-center text-xs font-bold text-[#4A2E1B]">
                        {item.initials}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#4A2E1B]">{item.author}</p>
                        <p className="text-[11px] text-[#9B6B43]">{item.stay_duration}</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#C5A059]">
                      Tamu Terverifikasi
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm italic text-[#7A5E4B] leading-relaxed">
                    &ldquo;{item.comment}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: FAQ Accordion */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#C5A059]">
                INFORMASI RESERVASI
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#4A2E1B] mt-1">
                Pertanyaan Umum (FAQ)
              </h2>
            </div>

            <div className="space-y-3">
              {FAQ_ITEMS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="bg-white border border-[#EAE2D6] rounded-xl overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="w-full px-5 py-4 flex items-center justify-between text-left cursor-pointer hover:bg-[#FDFBF7] transition-colors"
                    >
                      <span className="text-xs sm:text-sm font-semibold text-[#4A2E1B]">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#9B6B43] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-xs text-[#7A5E4B] leading-relaxed border-t border-[#EAE2D6]/60 pt-3">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Concierge CTA */}
            <div className="bg-[#F7F3EC] border border-[#EAE2D6] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#4A2E1B]">Butuh bantuan khusus?</p>
                <p className="text-[11px] text-[#7A5E4B]">
                  Hubungi VIP Concierge Kami untuk permintaan personal
                </p>
              </div>
              <a
                href="tel:+62 12345678"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#4A2E1B] text-[#FDFBF7] text-xs font-semibold hover:bg-[#3A2314] transition-colors shrink-0"
              >
                <Phone className="w-3.5 h-3.5" />
                +62 12345678
              </a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
