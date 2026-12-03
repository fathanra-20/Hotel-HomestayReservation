import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { User as UserIcon, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  minimal?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ minimal = false }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const isRoomsActive = location.pathname.startsWith('/rooms');
  const isBookingsActive = location.pathname.startsWith('/bookings');

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FDFBF7]/95 backdrop-blur-md border-b border-[#EAE2D6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link
          to="/"
          className="font-serif text-xl sm:text-2xl font-bold tracking-[0.18em] text-[#4A2E1B] hover:opacity-85 transition-opacity"
        >
          RISE
        </Link>

        {!minimal && (
          <>
            {/* Center Navigation */}
            <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
              <Link
                to="/rooms"
                className={`py-1 transition-colors border-b-2 ${
                  isRoomsActive
                    ? 'text-[#4A2E1B] border-[#4A2E1B] font-semibold'
                    : 'text-[#7A5E4B] border-transparent hover:text-[#4A2E1B]'
                }`}
              >
                Pilihan Kamar
              </Link>
              <Link
                to="/bookings"
                className={`py-1 transition-colors border-b-2 ${
                  isBookingsActive
                    ? 'text-[#4A2E1B] border-[#4A2E1B] font-semibold'
                    : 'text-[#7A5E4B] border-transparent hover:text-[#4A2E1B]'
                }`}
              >
                Riwayat Pemesanan
              </Link>
            </nav>

            {/* Right Auth / Profile */}
            <div className="hidden md:flex items-center gap-4">
              {user ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setProfileOpen((prev) => !prev)}
                    className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-full bg-[#F7F3EC] border border-[#EAE2D6] hover:border-[#9B6B43] transition-colors cursor-pointer"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#4A2E1B] text-[#FDFBF7] flex items-center justify-center">
                      <UserIcon className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs font-semibold text-[#4A2E1B] max-w-[120px] truncate">
                      {user.name}
                    </span>
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white border border-[#EAE2D6] rounded-xl shadow-lg py-2 z-50">
                      <div className="px-4 py-2 border-b border-[#EAE2D6]">
                        <p className="text-xs font-semibold text-[#4A2E1B] truncate">
                          {user.name}
                        </p>
                        <p className="text-[11px] text-[#9B6B43] truncate">{user.email}</p>
                      </div>
                      <Link
                        to="/rooms"
                        onClick={() => setProfileOpen(false)}
                        className="block px-4 py-2 text-xs text-[#4A2E1B] hover:bg-[#F7F3EC]"
                      >
                        Jelajahi Kamar & Villa
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setProfileOpen(false);
                          navigate('/');
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-red-700 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Keluar Akun
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link
                    to="/auth?tab=register"
                    className="text-xs font-semibold tracking-wider uppercase text-[#7A5E4B] hover:text-[#4A2E1B] transition-colors px-2 py-1.5"
                  >
                    Daftar
                  </Link>
                  <Link
                    to="/auth"
                    className="px-4 py-2 rounded-lg bg-[#4A2E1B] text-[#FDFBF7] text-xs font-semibold tracking-wider uppercase hover:bg-[#3A2314] transition-colors shadow-sm"
                  >
                    Masuk
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-lg text-[#4A2E1B] hover:bg-[#F7F3EC] cursor-pointer"
              aria-label="Toggle menu"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </>
        )}
      </div>

      {/* Mobile Menu */}
      {!minimal && menuOpen && (
        <div className="md:hidden border-t border-[#EAE2D6] bg-[#FDFBF7] px-4 py-4 space-y-3">
          <Link
            to="/rooms"
            onClick={() => setMenuOpen(false)}
            className="block text-sm font-medium text-[#4A2E1B] py-1.5"
          >
            Pilihan Kamar
          </Link>
          <Link
            to="/bookings"
            onClick={() => setMenuOpen(false)}
            className="block text-sm font-medium text-[#4A2E1B] py-1.5"
          >
            Riwayat Pemesanan
          </Link>
          {user ? (
            <div className="pt-2 border-t border-[#EAE2D6] flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#4A2E1B]">{user.name}</p>
                <p className="text-[11px] text-[#9B6B43]">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  logout();
                  setMenuOpen(false);
                }}
                className="text-xs font-semibold text-red-700 px-3 py-1.5 rounded-lg bg-red-50"
              >
                Keluar
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-[#EAE2D6] flex items-center gap-3">
              <Link
                to="/auth?tab=register"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center py-2 rounded-lg border border-[#D8CCBC] text-xs font-semibold uppercase text-[#4A2E1B]"
              >
                Daftar
              </Link>
              <Link
                to="/auth"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center py-2 rounded-lg bg-[#4A2E1B] text-xs font-semibold uppercase text-[#FDFBF7]"
              >
                Masuk
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
