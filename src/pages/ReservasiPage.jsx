import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Toast from '../components/ui/Toast'
import ReservasiDetailDrawer from '../components/reservasi/ReservasiDetailDrawer'
import ReservasiTable from '../components/reservasi/ReservasiTable'
import DashboardLayout from '../layouts/DashboardLayout'
import {
  RESERVATION_STATUS_LABELS,
  RESERVATION_STATUS_OPTIONS,
  RESERVATION_STATUS_VALUES,
} from '../constants/reservationStatus'
import { listReservasi, recordCashPayment, updateReservasiStatus } from '../services/reservasiService'
import { formatRupiah } from '../utils/format'

const PAGE_SIZE = 8
const STATUS_VALUES = RESERVATION_STATUS_VALUES

function describeAction(item, next) {
  const code = item?.booking_code ?? ''
  switch (next) {
    case 'cancelled':
      return { title: 'Batalkan reservasi?', message: `Reservasi ${code} akan dibatalkan. Tindakan ini tidak dapat diurungkan.`, confirmLabel: 'Batalkan', tone: 'danger' }
    case 'checked_in':
      return { title: 'Check-in tamu?', message: `Tamu untuk reservasi ${code} akan di-check-in.`, confirmLabel: 'Check-in', tone: 'primary' }
    case 'completed':
      return { title: 'Selesaikan reservasi?', message: `Reservasi ${code} akan ditandai selesai (check-out).`, confirmLabel: 'Check-out', tone: 'primary' }
    default:
      return { title: 'Ubah status reservasi?', message: `Status reservasi ${code} akan diubah.`, confirmLabel: 'Simpan', tone: 'primary' }
  }
}

export default function ReservasiPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const statusParam = searchParams.get('status')

  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [toastType, setToastType] = useState('success')
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState(() =>
    STATUS_VALUES.includes(statusParam) ? statusParam : 'all'
  )
  const [checkInFrom, setCheckInFrom] = useState('')
  const [checkInTo, setCheckInTo] = useState('')
  const [page, setPage] = useState(1)
  const [detail, setDetail] = useState(null)
  const [pendingAction, setPendingAction] = useState(null)
  const [pendingCashPayment, setPendingCashPayment] = useState(null)

  function load() {
    setLoading(true)
    setError('')
    window.setTimeout(() => {
      try {
        setRows(listReservasi())
      } catch {
        setError('Gagal memuat data reservasi.')
      } finally {
        setLoading(false)
      }
    }, 500)
  }

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 3000)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    const next = STATUS_VALUES.includes(statusParam) ? statusParam : 'all'
    setFilterStatus((current) => (current === next ? current : next))
  }, [statusParam])

  function showToast(message, type = 'success') {
    setToastType(type)
    setToast(message)
  }

  function changeStatus(value) {
    setFilterStatus(value)
    setPage(1)
    const params = new URLSearchParams(searchParams)
    if (value === 'all') {
      params.delete('status')
    } else {
      params.set('status', value)
    }
    setSearchParams(params, { replace: true })
  }

  const dateError =
    checkInFrom && checkInTo && checkInTo < checkInFrom
      ? 'Tanggal akhir tidak boleh sebelum tanggal awal.'
      : ''

  const filteredRows = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    return rows.filter((row) => {
      const matchSearch =
        !keyword ||
        row.booking_code.toLowerCase().includes(keyword) ||
        row.user_name.toLowerCase().includes(keyword)
      const matchStatus = filterStatus === 'all' || row.status === filterStatus

      let matchDate = true
      if (!dateError) {
        if (checkInFrom && row.check_in < checkInFrom) matchDate = false
        if (checkInTo && row.check_in > checkInTo) matchDate = false
      }

      return matchSearch && matchStatus && matchDate
    })
  }, [rows, search, filterStatus, checkInFrom, checkInTo, dateError])

  const total = filteredRows.length
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * PAGE_SIZE
  const endIndex = Math.min(startIndex + PAGE_SIZE, total)
  const paginatedRows = filteredRows.slice(startIndex, endIndex)

  useEffect(() => {
    setPage(1)
  }, [search, filterStatus, checkInFrom, checkInTo])

  function resetFilters() {
    setSearch('')
    setCheckInFrom('')
    setCheckInTo('')
    setFilterStatus('all')
    setPage(1)
    setSearchParams(new URLSearchParams(), { replace: true })
  }

  function requestAction(item, next) {
    setPendingAction({ item, next })
  }

  function confirmAction() {
    if (!pendingAction) return
    const { item, next } = pendingAction
    try {
      const updated = updateReservasiStatus(item.id, next)
      setRows(listReservasi())
      setDetail((current) => (current && current.id === updated.id ? updated : current))
      setPendingAction(null)
      showToast(`Status reservasi ${item.booking_code} diubah menjadi ${RESERVATION_STATUS_LABELS[next]}.`)
    } catch (err) {
      setPendingAction(null)
      showToast(err?.message || 'Gagal mengubah status reservasi.', 'error')
    }
  }

  const pendingInfo = pendingAction ? describeAction(pendingAction.item, pendingAction.next) : null

  function requestCashPayment(item) {
    setPendingCashPayment(item)
  }

  function confirmCashPayment() {
    if (!pendingCashPayment) return
    try {
      const updated = recordCashPayment(pendingCashPayment.id)
      setRows(listReservasi())
      setDetail((current) => (current && current.id === updated.id ? updated : current))
      setPendingCashPayment(null)
      showToast('Pembayaran tunai berhasil dicatat.')
    } catch (err) {
      setPendingCashPayment(null)
      showToast(err?.message || 'Gagal mencatat pembayaran tunai.', 'error')
    }
  }

  return (
    <DashboardLayout title="Reservasi" activeNav="reservasi">
      <section>
        <div>
          <h1 className="text-[30px] font-bold leading-[45px] text-dashboard-ink">Kelola Reservasi</h1>
          <p className="mt-[4px] text-[14px] font-normal leading-[21px] text-dashboard-muted">
            Pantau, cari, dan perbarui status reservasi pelanggan.
          </p>
        </div>
      </section>

      <section className="mt-6 rounded-[24px] border border-dashboard-line bg-white p-4 sm:p-5">
        <div className="grid gap-4 items-end lg:grid-cols-[minmax(0,1fr)_180px_160px_160px_auto]">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Cari reservasi</span>
            <div className="relative">
              <svg
                viewBox="0 0 24 24"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="text"
                placeholder="Cari kode booking atau nama pelanggan..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand/30"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Status</span>
            <div className="relative">
              <select
                value={filterStatus}
                onChange={(event) => changeStatus(event.target.value)}
                className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-9 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/30"
              >
                <option value="all">Semua status</option>
                {RESERVATION_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
              <svg
                viewBox="0 0 24 24"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Check-in dari</span>
            <input
              type="date"
              value={checkInFrom}
              max={checkInTo || undefined}
              onChange={(event) => setCheckInFrom(event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/30"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Sampai</span>
            <input
              type="date"
              value={checkInTo}
              min={checkInFrom || undefined}
              onChange={(event) => setCheckInTo(event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/30"
            />
          </label>

          <button
            type="button"
            onClick={resetFilters}
            className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Reset
          </button>
        </div>

        {dateError && (
          <p className="mt-3 text-[12px] font-medium leading-[18px] text-[#B91C1C]">{dateError}</p>
        )}
      </section>

      <section className="mt-6">
        {error ? (
          <div className="rounded-[24px] border border-dashboard-line bg-white px-[23px] py-[32px] text-center">
            <p className="text-[13px] text-[#B91C1C]">{error}</p>
            <button
              type="button"
              onClick={load}
              className="mt-4 h-10 rounded-full bg-brand px-[18px] text-[12px] font-bold leading-[18px] text-white transition hover:bg-brand-hover"
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <>
            <ReservasiTable
              rows={paginatedRows}
              loading={loading}
              onOpenDetail={setDetail}
            />

            {!loading && total > 0 && (
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[12px] font-normal leading-[18px] text-dashboard-muted">
                  Menampilkan {startIndex + 1}-{endIndex} dari {total} reservasi
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    disabled={currentPage <= 1}
                    className="h-9 rounded-full bg-dashboard-soft px-[14px] text-[12px] font-bold leading-[18px] text-dashboard-deep transition hover:bg-dashboard-line disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Sebelumnya
                  </button>
                  <span className="text-[12px] font-semibold leading-[18px] text-dashboard-ink">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                    disabled={currentPage >= totalPages}
                    className="h-9 rounded-full bg-dashboard-soft px-[14px] text-[12px] font-bold leading-[18px] text-dashboard-deep transition hover:bg-dashboard-line disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <ReservasiDetailDrawer
        open={Boolean(detail)}
        item={detail}
        onClose={() => setDetail(null)}
        onAction={requestAction}
        onRecordCashPayment={requestCashPayment}
      />
      <ConfirmDialog
        open={Boolean(pendingAction)}
        title={pendingInfo?.title}
        message={pendingInfo?.message}
        confirmLabel={pendingInfo?.confirmLabel}
        tone={pendingInfo?.tone}
        onConfirm={confirmAction}
        onCancel={() => setPendingAction(null)}
      />
      <ConfirmDialog
        open={Boolean(pendingCashPayment)}
        title={`Catat pembayaran tunai ${formatRupiah(pendingCashPayment?.total_price ?? 0)} untuk ${pendingCashPayment?.booking_code ?? ''}?`}
        confirmLabel="Ya, Catat"
        cancelLabel="Batal"
        tone="primary"
        onConfirm={confirmCashPayment}
        onCancel={() => setPendingCashPayment(null)}
      />
      <Toast message={toast} tone={toastType} />
    </DashboardLayout>
  )
}
