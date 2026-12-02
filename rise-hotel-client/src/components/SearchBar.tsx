import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, BedDouble, Users, Search } from 'lucide-react';
import { Button } from './Button';

interface SearchBarProps {
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialCategory?: string;
  initialGuests?: number;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  initialCheckIn = '2026-12-14',
  initialCheckOut = '2026-12-17',
  initialCategory = 'all',
  initialGuests = 2,
}) => {
  const navigate = useNavigate();
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [category, setCategory] = useState(initialCategory);
  const [guests, setGuests] = useState(initialGuests);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({
      checkIn,
      checkOut,
      category,
      guests: String(guests),
    });
    navigate(`/rooms?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#EAE2D6] rounded-2xl shadow-xl p-3 sm:p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
    >
      {/* Check-in */}
      <div className="md:col-span-3 px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6]">
        <label className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase text-[#9B6B43]">
          <Calendar className="w-3 h-3 text-[#C5A059]" />
          Check-In
        </label>
        <input
          type="date"
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
          className="w-full mt-1 text-xs sm:text-sm font-medium text-[#4A2E1B] bg-transparent focus:outline-none"
        />
      </div>

      {/* Check-out */}
      <div className="md:col-span-3 px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6]">
        <label className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase text-[#9B6B43]">
          <Calendar className="w-3 h-3 text-[#C5A059]" />
          Check-Out
        </label>
        <input
          type="date"
          value={checkOut}
          min={checkIn}
          onChange={(e) => setCheckOut(e.target.value)}
          className="w-full mt-1 text-xs sm:text-sm font-medium text-[#4A2E1B] bg-transparent focus:outline-none"
        />
      </div>

      {/* Kategori Kamar */}
      <div className="md:col-span-2 px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6]">
        <label className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase text-[#9B6B43]">
          <BedDouble className="w-3 h-3 text-[#C5A059]" />
          Kategori
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full mt-1 text-xs sm:text-sm font-medium text-[#4A2E1B] bg-transparent focus:outline-none cursor-pointer"
        >
          <option value="all">Semua Tipe</option>
          <option value="Private Villa">Private Villa</option>
          <option value="Oceanfront Suite">Oceanfront Suite</option>
          <option value="Royal Penthouse">Royal Penthouse</option>
          <option value="Deluxe Suite">Deluxe Suite</option>
        </select>
      </div>

      {/* Jumlah Tamu */}
      <div className="md:col-span-2 px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6]">
        <label className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase text-[#9B6B43]">
          <Users className="w-3 h-3 text-[#C5A059]" />
          Tamu
        </label>
        <select
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
          className="w-full mt-1 text-xs sm:text-sm font-medium text-[#4A2E1B] bg-transparent focus:outline-none cursor-pointer"
        >
          <option value={1}>1 Tamu</option>
          <option value={2}>2 Tamu</option>
          <option value={3}>3 Tamu</option>
          <option value={4}>4 Tamu</option>
        </select>
      </div>

      {/* Submit */}
      <div className="md:col-span-2">
        <Button type="submit" variant="primary" size="lg" fullWidth className="h-full py-3.5 text-xs tracking-wider uppercase">
          <Search className="w-3.5 h-3.5" />
          Cek Ketersediaan
        </Button>
      </div>
    </form>
  );
};
