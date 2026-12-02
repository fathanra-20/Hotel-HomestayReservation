import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import DashboardPage from '../pages/DashboardPage'
import FasilitasPage from '../pages/FasilitasPage'
import KamarPage from '../pages/KamarPage'
import PembayaranPage from '../pages/PembayaranPage'
import ReservasiPage from '../pages/ReservasiPage'
import TipeKamarPage from '../pages/TipeKamarPage'

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/tipe-kamar" element={<TipeKamarPage />} />
        <Route path="/kamar" element={<KamarPage />} />
        <Route path="/fasilitas" element={<FasilitasPage />} />
        <Route path="/admin/reservasi" element={<ReservasiPage />} />
        <Route path="/reservasi" element={<Navigate to="/admin/reservasi" replace />} />
        <Route path="/admin/pembayaran" element={<PembayaranPage />} />
        <Route path="/pembayaran" element={<Navigate to="/admin/pembayaran" replace />} />
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
