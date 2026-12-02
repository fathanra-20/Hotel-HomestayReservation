import React from 'react';
import { MapPin, Phone, Mail, Clock, Award, Star, Leaf, Share2, Camera, Globe } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#FDFBF7] border-t border-[#EAE2D6] pt-14 pb-8 text-[#4A2E1B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#EAE2D6]">
          {/* Brand Description */}
          <div className="md:col-span-5 space-y-4">
            <div>
              <h3 className="font-serif text-xl font-bold tracking-[0.12em] text-[#4A2E1B]">
                RISE HOTEL
              </h3>
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#9B6B43] mt-0.5">
                SANCTUARY OF REFINED LIVING
              </p>
            </div>
            <p className="text-xs leading-relaxed text-[#7A5E4B] max-w-sm">
              Sebuah suaka peristirahatan bintang lima yang menyatukan kenyamanan artisanal,
              kehangatan layanan murni, dan kemewahan alami di jantung lanskap tropis yang tenang.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {[
                { icon: Share2, label: 'Bagikan' },
                { icon: Camera, label: 'Galeri Sosial' },
                { icon: Globe, label: 'Situs Resmi' },
              ].map(({ icon: Icon, label }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  className="w-8 h-8 rounded-full bg-[#F5EFE6] border border-[#EAE2D6] flex items-center justify-center text-[#7A5E4B] hover:text-[#4A2E1B] hover:border-[#9B6B43] transition-colors cursor-pointer"
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          </div>

          {/* Reservasi & Concierge */}
          <div className="md:col-span-4 space-y-3.5">
            <h4 className="font-serif text-sm font-semibold text-[#4A2E1B]">
              Reservasi &amp; Concierge
            </h4>
            <ul className="space-y-2.5 text-xs text-[#7A5E4B]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-3.5 h-3.5 text-[#C5A059] shrink-0 mt-0.5" />
                <span>Jl. Cendana No. 88, Kawasan Resor Eksklusif, Bali 80361</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                <span>+62 12345678</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                <span>reservations@risehotel.com</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                <span>Concierge 24/7 Siaga Melayani</span>
              </li>
            </ul>
          </div>

          {/* Penghargaan */}
          <div className="md:col-span-3 space-y-3.5">
            <h4 className="font-serif text-sm font-semibold text-[#4A2E1B]">Penghargaan</h4>
            <ul className="space-y-3 text-xs text-[#7A5E4B]">
              <li className="flex items-start gap-2.5">
                <Award className="w-3.5 h-3.5 text-[#C5A059] shrink-0 mt-0.5" />
                <span>Forbes 5-Star Sanctuary 2026</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Star className="w-3.5 h-3.5 text-[#C5A059] shrink-0 mt-0.5" />
                <span>World Luxury Hotel Awards</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Leaf className="w-3.5 h-3.5 text-[#C5A059] shrink-0 mt-0.5" />
                <span>Global Sustainable Retreat</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#9B6B43]">
          <p>© 2026 Rise Hotel &amp; Sanctuary. Hak cipta dilindungi undang-undang.</p>
          <div className="flex items-center gap-5">
            <a href="#privasi" className="hover:text-[#4A2E1B] transition-colors">
              Kebijakan Privasi
            </a>
            <a href="#syarat" className="hover:text-[#4A2E1B] transition-colors">
              Syarat &amp; Ketentuan
            </a>
            <a href="#sertifikasi" className="hover:text-[#4A2E1B] transition-colors">
              Sertifikasi Hotel
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
