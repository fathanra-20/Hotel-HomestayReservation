import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, BedDouble, Users, Search } from 'lucide-react';
import { Button } from './Button';
import { RiseSelect } from './RiseSelect';
import { RiseDatePicker } from './RiseDatePicker';

interface SearchBarProps {
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialCategory?: string;
  initialGuests?: number;
}

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'Semua Tipe' },
  { value: 'Private Villa', label: 'Private Villa' },
  { value: 'Oceanfront Suite', label: 'Oceanfront Suite' },
  { value: 'Royal Penthouse', label: 'Royal Penthouse' },
  { value: 'Deluxe Suite', label: 'Deluxe Suite' },
];

const GUEST_OPTIONS = [
  { value: '1', label: '1 Tamu' },
  { value: '2', label: '2 Tamu' },
  { value: '3', label: '3 Tamu' },
  { value: '4', label: '4 Tamu' },
];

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

  const handleCheckInChange = (nextCheckIn: string) => {
    setCheckIn(nextCheckIn);
    if (checkOut <= nextCheckIn) {
      const d = new Date(nextCheckIn);
      d.setDate(d.getDate() + 1);
      setCheckOut(d.toISOString().split('T')[0]);
    }
  };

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
      <div className="md:col-span-3 px-3.5 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6] hover:border-[#9B6B43]/60 transition-colors">
        <label className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase text-[#9B6B43] mb-1">
          <Calendar className="w-3 h-3 text-[#C5A059]" />
          Check-In
        </label>
        <RiseDatePicker value={checkIn} onChange={handleCheckInChange} />
      </div>

      {/* Check-out */}
      <div className="md:col-span-3 px-3.5 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6] hover:border-[#9B6B43]/60 transition-colors">
        <label className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase text-[#9B6B43] mb-1">
          <Calendar className="w-3 h-3 text-[#C5A059]" />
          Check-Out
        </label>
        <RiseDatePicker value={checkOut} minDate={checkIn} onChange={setCheckOut} />
      </div>

      {/* Kategori Kamar */}
      <div className="md:col-span-2 px-3.5 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6] hover:border-[#9B6B43]/60 transition-colors">
        <label className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase text-[#9B6B43] mb-1">
          <BedDouble className="w-3 h-3 text-[#C5A059]" />
          Kategori
        </label>
        <RiseSelect value={category} onChange={setCategory} options={CATEGORY_OPTIONS} />
      </div>

      {/* Jumlah Tamu */}
      <div className="md:col-span-2 px-3.5 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#EAE2D6] hover:border-[#9B6B43]/60 transition-colors">
        <label className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase text-[#9B6B43] mb-1">
          <Users className="w-3 h-3 text-[#C5A059]" />
          Tamu
        </label>
        <RiseSelect
          value={String(guests)}
          onChange={(val) => setGuests(Number(val))}
          options={GUEST_OPTIONS}
        />
      </div>

      {/* Submit */}
      <div className="md:col-span-2">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          className="h-full py-3.5 text-xs tracking-wider uppercase"
        >
          <Search className="w-3.5 h-3.5" />
          Cek Ketersediaan
        </Button>
      </div>
    </form>
  );
};
