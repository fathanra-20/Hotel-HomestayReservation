import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Maximize2, BedDouble, Users, MapPin, ArrowRight, Eye } from 'lucide-react';
import type { RoomType } from '../types';
import { formatRupiah } from '../utils/format';
import { Badge } from './Badge';
import { Button } from './Button';

interface RoomCardProps {
  room: RoomType;
  variant?: 'grid' | 'horizontal' | 'compact';
}

export const RoomCard: React.FC<RoomCardProps> = ({ room, variant = 'grid' }) => {
  const detailPath = `/rooms/${room.room_type_id}`;

  if (variant === 'compact') {
    return (
      <div className="group bg-white border border-[#EAE2D6] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col sm:flex-row">
        <div className="relative sm:w-48 h-48 sm:h-auto shrink-0 overflow-hidden bg-[#EFE8DC]">
          <img
            src={room.image}
            alt={room.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {room.badge_label && (
            <div className="absolute top-3 left-3">
              <Badge variant="dark">{room.badge_label}</Badge>
            </div>
          )}
        </div>
        <div className="p-5 flex flex-col justify-between flex-1">
          <div>
            <p className="text-[11px] font-medium text-[#9B6B43]">
              {room.area_sqm} m² • {room.bed_type} • Maks {room.capacity} Tamu
            </p>
            <h3 className="font-serif text-lg font-semibold text-[#4A2E1B] mt-1">
              {room.name}
            </h3>
            <p className="text-xs text-[#7A5E4B] mt-1.5 line-clamp-2">{room.description}</p>
          </div>
          <div className="mt-4 pt-3 border-t border-[#EAE2D6] flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-[#9B6B43] block">
                Mulai dari
              </span>
              <span className="text-base font-bold text-[#4A2E1B]">
                {formatRupiah(room.price)}
              </span>
              <span className="text-xs text-[#9B6B43]"> /malam</span>
            </div>
            <Link to={detailPath}>
              <Button variant="outline" size="sm">
                Detail
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'horizontal') {
    return (
      <div className="group bg-white border border-[#EAE2D6] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 grid grid-cols-1 lg:grid-cols-12">
        {/* Image side */}
        <div className="relative lg:col-span-5 min-h-[250px] lg:min-h-[300px] overflow-hidden bg-[#EFE8DC]">
          <img
            src={room.image}
            alt={room.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-4 left-4">
            <Badge variant="outline">{room.wing}</Badge>
          </div>
          <div className="absolute bottom-4 left-4">
            <Badge variant="dark">KATEGORI: {room.category}</Badge>
          </div>
        </div>

        {/* Content side */}
        <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs text-[#4A2E1B]">
                <Star className="w-3.5 h-3.5 fill-[#C5A059] text-[#C5A059]" />
                <span className="font-bold">{room.rating.toFixed(2)}</span>
                <span className="text-[#9B6B43]">({room.review_count} ulasan terverifikasi)</span>
              </div>
              {room.highlight_tag && <Badge variant="soft">{room.highlight_tag}</Badge>}
            </div>

            <h3 className="font-serif text-2xl font-semibold text-[#4A2E1B] mt-2">
              {room.name}
            </h3>
            <p className="flex items-center gap-1.5 text-xs text-[#9B6B43] mt-1">
              <MapPin className="w-3.5 h-3.5 text-[#C5A059]" />
              {room.location_note}
            </p>

            {/* 3 Spec Boxes */}
            <div className="grid grid-cols-3 gap-2.5 mt-4">
              <div className="bg-[#FDFBF7] border border-[#EAE2D6] rounded-xl p-2.5 text-center">
                <p className="text-[10px] uppercase tracking-wider text-[#9B6B43] flex items-center justify-center gap-1">
                  <Maximize2 className="w-3 h-3" /> Luas Kamar
                </p>
                <p className="text-xs sm:text-sm font-bold text-[#4A2E1B] mt-0.5">
                  {room.area_sqm} m²
                </p>
              </div>
              <div className="bg-[#FDFBF7] border border-[#EAE2D6] rounded-xl p-2.5 text-center">
                <p className="text-[10px] uppercase tracking-wider text-[#9B6B43] flex items-center justify-center gap-1">
                  <BedDouble className="w-3 h-3" /> Tipe Ranjang
                </p>
                <p className="text-xs sm:text-sm font-bold text-[#4A2E1B] mt-0.5">
                  {room.bed_type}
                </p>
              </div>
              <div className="bg-[#FDFBF7] border border-[#EAE2D6] rounded-xl p-2.5 text-center">
                <p className="text-[10px] uppercase tracking-wider text-[#9B6B43] flex items-center justify-center gap-1">
                  <Users className="w-3 h-3" /> Kapasitas
                </p>
                <p className="text-xs sm:text-sm font-bold text-[#4A2E1B] mt-0.5">
                  Maks. {room.capacity} Tamu
                </p>
              </div>
            </div>

            {/* Facility Chips */}
            <div className="flex flex-wrap gap-1.5 mt-4">
              {room.facilities.slice(0, 5).map((fac) => (
                <span
                  key={fac.facility_id}
                  className="px-2.5 py-1 rounded-md bg-[#F7F3EC] border border-[#EAE2D6] text-[11px] text-[#7A5E4B]"
                >
                  {fac.name}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#EAE2D6] flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9B6B43] block">
                Mulai dari
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-xl sm:text-2xl font-bold text-[#4A2E1B]">
                  {formatRupiah(room.price)}
                </span>
                <span className="text-xs text-[#9B6B43]">/ malam</span>
              </div>
              <span className="text-[11px] text-[#9B6B43]">
                Termasuk pajak &amp; layanan sarapan
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <Link to={detailPath}>
                <Button variant="outline" size="md">
                  <Eye className="w-4 h-4" />
                  Detail Kamar
                </Button>
              </Link>
              <Link to={detailPath}>
                <Button variant="primary" size="md">
                  Pesan Sekarang
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default: 'grid' variant (for HomePage)
  return (
    <div className="group bg-white border border-[#EAE2D6] rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col">
      <div className="relative h-56 overflow-hidden bg-[#EFE8DC]">
        <img
          src={room.image}
          alt={room.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {room.badge_label && (
          <div className="absolute top-3.5 left-3.5">
            <Badge variant="dark">{room.badge_label}</Badge>
          </div>
        )}
        <div className="absolute bottom-3.5 right-3.5 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
          <Star className="w-3 h-3 fill-[#C5A059] text-[#C5A059]" />
          <span className="text-xs font-bold text-[#4A2E1B]">{room.rating.toFixed(2)}</span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 text-[11px] text-[#9B6B43]">
            <span className="flex items-center gap-1">
              <Maximize2 className="w-3 h-3" /> {room.area_sqm} m²
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <BedDouble className="w-3 h-3" /> {room.bed_type}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3" /> {room.capacity} Tamu
            </span>
          </div>

          <h3 className="font-serif text-xl font-semibold text-[#4A2E1B] mt-2">
            {room.name}
          </h3>
          <p className="text-xs text-[#7A5E4B] mt-1.5 line-clamp-2 leading-relaxed">
            {room.description}
          </p>

          <div className="flex flex-wrap gap-1.5 mt-3.5">
            {room.facilities.slice(0, 3).map((fac) => (
              <span
                key={fac.facility_id}
                className="px-2 py-0.5 rounded bg-[#F7F3EC] border border-[#EAE2D6] text-[10px] font-medium text-[#7A5E4B]"
              >
                {fac.name}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-[#EAE2D6] flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-[#9B6B43] block">
              Mulai dari
            </span>
            <span className="text-lg font-bold text-[#4A2E1B]">{formatRupiah(room.price)}</span>
            <span className="text-xs text-[#9B6B43]"> /malam</span>
          </div>
          <Link to={detailPath}>
            <Button variant="primary" size="sm" className="uppercase tracking-wider">
              Pesan
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
