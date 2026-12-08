import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'

import { AuthProvider } from './pelanggan/context/AuthContext'
import { BookingProvider } from './pelanggan/context/BookingContext'
import { HomePage } from './pelanggan/pages/HomePage'
import { AuthPage } from './pelanggan/pages/AuthPage'
import { RoomsPage } from './pelanggan/pages/RoomsPage'
import { RoomDetailPage } from './pelanggan/pages/RoomDetailPage'
import { CheckoutPage } from './pelanggan/pages/CheckoutPage'
import { BookingsPage } from './pelanggan/pages/BookingsPage'

import DashboardPage from './pengelola/pages/DashboardPage'
import TipeKamarPage from './pengelola/pages/TipeKamarPage'
import KamarPage from './pengelola/pages/KamarPage'
import FasilitasPage from './pengelola/pages/FasilitasPage'
import ReservasiPage from './pengelola/pages/ReservasiPage'
import PembayaranPage from './pengelola/pages/PembayaranPage'
import AvailabilityPage from './pengelola/pages/AvailabilityPage'

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

export default function App() {
  return (
    <AuthProvider>
      <BookingProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* Area pelanggan (publik) */}
            <Route path="/" element={<HomePage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/rooms" element={<RoomsPage />} />
            <Route path="/rooms/:id" element={<RoomDetailPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/bookings" element={<BookingsPage />} />

            {/* Area pengelola */}
            <Route path="/admin" element={<DashboardPage />} />
            <Route path="/admin/tipe-kamar" element={<TipeKamarPage />} />
            <Route path="/admin/kamar" element={<KamarPage />} />
            <Route path="/admin/fasilitas" element={<FasilitasPage />} />
            <Route path="/admin/reservasi" element={<ReservasiPage />} />
            <Route path="/admin/pembayaran" element={<PembayaranPage />} />
            <Route path="/admin/ketersediaan" element={<AvailabilityPage />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </BookingProvider>
    </AuthProvider>
  )
}
