import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from '../components/ProtectedRoute'
import AvailabilityPage from '../pages/AvailabilityPage'
import DashboardPage from '../pages/DashboardPage'
import FasilitasPage from '../pages/FasilitasPage'
import KamarPage from '../pages/KamarPage'
import LoginPage from '../pages/LoginPage'
import PembayaranPage from '../pages/PembayaranPage'
import ReservasiPage from '../pages/ReservasiPage'
import TipeKamarPage from '../pages/TipeKamarPage'

function withAuth(element) {
  return <ProtectedRoute>{element}</ProtectedRoute>
}

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={withAuth(<DashboardPage />)} />
        <Route path="/tipe-kamar" element={withAuth(<TipeKamarPage />)} />
        <Route path="/kamar" element={withAuth(<KamarPage />)} />
        <Route path="/fasilitas" element={withAuth(<FasilitasPage />)} />
        <Route path="/admin/reservasi" element={withAuth(<ReservasiPage />)} />
        <Route path="/reservasi" element={<Navigate to="/admin/reservasi" replace />} />
        <Route path="/admin/pembayaran" element={withAuth(<PembayaranPage />)} />
        <Route path="/pembayaran" element={<Navigate to="/admin/pembayaran" replace />} />
        <Route path="/admin/pencarian-kamar" element={<Navigate to="/admin/ketersediaan" replace />} />
        <Route path="/admin/ketersediaan" element={withAuth(<AvailabilityPage />)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
