import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Toast from '../components/ui/Toast'
import ReservationDetailDrawer from '../components/reservasi/ReservasiDetailDrawer'
import ReservationsTable from '../components/reservasi/ReservasiTable'
import FilterSelect from '../components/ui/FilterSelect'
import DashboardLayout from '../layouts/DashboardLayout'
import {
  RESERVATION_STATUS_LABELS,
  RESERVATION_STATUS_OPTIONS,
  RESERVATION_STATUS_VALUES,
} from '../constants/reservationStatus'
import {
  listReservations,
  recordCashPayment,
  updateReservationStatus,
} from '../services/reservasiService'
import { formatRupiah } from '../utils/format'

const PAGE_SIZE = 8
const STATUS_VALUES = RESERVATION_STATUS_VALUES

const VIEW_OPTIONS = [
  { value: 'all', label: 'Semua' },
  { value: 'active', label: 'Aktif' },
  { value: 'history', label: 'Riwayat' },
]

const HISTORY_STATUSES = new Set(['completed', 'cancelled'])
const ACTIVE_STATUSES = new Set(['pending', 'confirmed', 'checked_in'])

const PAYMENT_STATUS_OPTIONS = [
  { value: 'all', label: 'Semua' },
  { value: 'paid', label: 'Lunas' },
  { value: 'pending', label: 'Menunggu' },
]

function describeReservationAction(item, next) {
  const code = item?.booking_code ?? ''

  switch (next) {
    case 'cancelled':
      return {
        title: 'Batalkan reservasi?',
        message: `Reservasi ${code} akan dibatalkan. Tindakan ini tidak dapat diurungkan.`,
        confirmLabel: 'Batalkan',
        tone: 'danger',
      }

    case 'checked_in':
      return {
        title: 'Check-in tamu?',
        message: `Tamu untuk reservasi ${code} akan di-check-in.`,
        confirmLabel: 'Check-in',
        tone: 'primary',
      }

    case 'completed':
      return {
        title: 'Selesaikan reservasi?',
        message: `Reservasi ${code} akan ditandai selesai (check-out).`,
        confirmLabel: 'Check-out',
        tone: 'primary',
      }

    default:
      return {
        title: 'Ubah status reservasi?',
        message: `Status reservasi ${code} akan diubah.`,
        confirmLabel: 'Simpan',
        tone: 'primary',
      }
  }
}

export default function ReservationsPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const statusParam = searchParams.get('status')
  const searchParam = searchParams.get('search')
  const viewParam = searchParams.get('view')
  const paymentParam = searchParams.get('payment')

  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [toastType, setToastType] = useState('success')

  const [search, setSearch] = useState(searchParam ?? '')

  const [filterStatus, setFilterStatus] = useState(() =>
    STATUS_VALUES.includes(statusParam) ? statusParam : 'all'
  )

  const [filterView, setFilterView] = useState(() =>
    VIEW_OPTIONS.some((option) => option.value === viewParam)
      ? viewParam
      : 'all'
  )

  const [filterPayment, setFilterPayment] = useState(() =>
    PAYMENT_STATUS_OPTIONS.some((option) => option.value === paymentParam)
      ? paymentParam
      : 'all'
  )

  const [checkInFrom, setCheckInFrom] = useState('')
  const [checkInTo, setCheckInTo] = useState('')
  const [page, setPage] = useState(1)
  const [detail, setDetail] = useState(null)
  const [pendingAction, setPendingAction] = useState(null)
  const [pendingCashPayment, setPendingCashPayment] = useState(null)

  function loadReservations() {
    setLoading(true)
    setError('')

    window.setTimeout(() => {
      try {
        setRows(listReservations())
      } catch {
        setError('Gagal memuat data reservasi.')
      } finally {
        setLoading(false)
      }
    }, 500)
  }

  useEffect(() => {
    loadReservations()
  }, [])

  useEffect(() => {
    if (!toast) return undefined

    const timer = window.setTimeout(() => setToast(''), 3000)

    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    const next = STATUS_VALUES.includes(statusParam)
      ? statusParam
      : 'all'

    setFilterStatus((current) => (current === next ? current : next))
  }, [statusParam])

  useEffect(() => {
    const next = VIEW_OPTIONS.some((option) => option.value === viewParam)
      ? viewParam
      : 'all'

    setFilterView((current) => (current === next ? current : next))
  }, [viewParam])

  useEffect(() => {
    const next = PAYMENT_STATUS_OPTIONS.some(
      (option) => option.value === paymentParam
    )
      ? paymentParam
      : 'all'

    setFilterPayment((current) => (current === next ? current : next))
  }, [paymentParam])

  useEffect(() => {
    setSearch(searchParam ?? '')
    setPage(1)
  }, [searchParam])

  function showToast(message, type = 'success') {
    setToastType(type)
    setToast(message)
  }

  function updateParams(key, value, defaultValue = 'all') {
    const params = new URLSearchParams(searchParams)

    if (value === defaultValue) {
      params.delete(key)
    } else {
      params.set(key, value)
    }

    setSearchParams(params, { replace: true })
  }

  function changeStatus(value) {
    setFilterStatus(value)
    setPage(1)
    updateParams('status', value)
  }

  function changeView(value) {
    setFilterView(value)
    setPage(1)
    updateParams('view', value)
  }

  function changePayment(value) {
    setFilterPayment(value)
    setPage(1)
    updateParams('payment', value)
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

      const matchStatus =
        filterStatus === 'all' || row.status === filterStatus

      const matchView =
        filterView === 'all' ||
        (filterView === 'history' && HISTORY_STATUSES.has(row.status)) ||
        (filterView === 'active' && ACTIVE_STATUSES.has(row.status))

      const matchPayment =
        filterPayment === 'all' ||
        row.payment?.status === filterPayment

      let matchDate = true

      if (!dateError) {
        if (checkInFrom && row.check_in < checkInFrom) {
          matchDate = false
        }

        if (checkInTo && row.check_in > checkInTo) {
          matchDate = false
        }
      }

      return (
        matchSearch &&
        matchStatus &&
        matchView &&
        matchPayment &&
        matchDate
      )
    })
  }, [
    rows,
    search,
    filterStatus,
    filterView,
    filterPayment,
    checkInFrom,
    checkInTo,
    dateError,
  ])

  const total = filteredRows.length
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * PAGE_SIZE
  const endIndex = Math.min(startIndex + PAGE_SIZE, total)
  const paginatedRows = filteredRows.slice(startIndex, endIndex)

  useEffect(() => {
    setPage(1)
  }, [
    search,
    filterStatus,
    filterView,
    filterPayment,
    checkInFrom,
    checkInTo,
  ])

  function resetFilters() {
    setSearch('')
    setCheckInFrom('')
    setCheckInTo('')
    setFilterStatus('all')
    setFilterView('all')
    setFilterPayment('all')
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
      const updated = updateReservationStatus(item.id, next)

      setRows(listReservations())

      setDetail((current) =>
        current && current.id === updated.id ? updated : current
      )

      setPendingAction(null)

      showToast(
        `Status reservasi ${item.booking_code} diubah menjadi ${RESERVATION_STATUS_LABELS[next]}.`
      )
    } catch (err) {
      setPendingAction(null)

      showToast(
        err?.message || 'Gagal mengubah status reservasi.',
        'error'
      )
    }
  }

  const pendingInfo = pendingAction
    ? describeReservationAction(pendingAction.item, pendingAction.next)
    : null

  function requestCashPayment(item) {
    setPendingCashPayment(item)
  }

  function confirmCashPayment() {
    if (!pendingCashPayment) return

    try {
      const updated = recordCashPayment(pendingCashPayment.id)

      setRows(listReservations())

      setDetail((current) =>
        current && current.id === updated.id ? updated : current
      )

      setPendingCashPayment(null)

      showToast('Pembayaran tunai berhasil dicatat.')
    } catch (err) {
      setPendingCashPayment(null)

      showToast(
        err?.message || 'Gagal mencatat pembayaran tunai.',
        'error'
      )
    }
  }

  return (
    <DashboardLayout title="Reservasi" activeNav="reservasi">
      <section>
        <div>
          <h1 className="font-display text-[30px] font-bold leading-[45px] text-dashboard-ink">
            Kelola Reservasi
          </h1>

          <p className="mt-[4px] text-[14px] font-normal leading-[21px] text-dashboard-muted">
            Pantau, cari, dan perbarui status reservasi pelanggan.
          </p>
        </div>
      </section>

      <section className="mt-4 rounded-2xl border border-dashboard-line bg-white p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="inline-flex rounded-md bg-surface-track p-1">
              {VIEW_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => changeView(option.value)}
                  className={`h-9 rounded-md px-5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-brand/40 ${
                    filterView === option.value
                      ? 'bg-white text-brand shadow-sm'
                      : 'text-dashboard-muted hover:text-dashboard-ink'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {dateError && (
              <p className="text-xs text-danger" aria-live="polite">
                {dateError}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="h-10 shrink-0 rounded-md border border-line bg-transparent px-4 text-sm font-medium text-ink transition hover:bg-brand-soft focus:outline-none focus:ring-2 focus:ring-brand/40"
          >
            Reset
          </button>
        </div>

        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1.1fr)] items-start gap-3">
          <label htmlFor="reservasi-search" className="block min-w-0">
            <span className="mb-1.5 block text-xs font-semibold text-dashboard-muted">
              Pencarian
            </span>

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
                id="reservasi-search"
                type="text"
                placeholder="Kode booking atau nama..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-10 w-full min-w-0 rounded-md border border-dashboard-line bg-surface-field px-4 pl-9 pr-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand/40"
              />
            </div>
          </label>

          <label htmlFor="reservasi-status" className="block min-w-0">
            <span className="mb-1.5 block text-xs font-semibold text-dashboard-muted">
              Status
            </span>

            <FilterSelect
              id="reservasi-status"
              value={filterStatus}
              onChange={changeStatus}
              ariaLabel="Filter status reservasi"
              options={[
                { value: 'all', label: 'Semua' },
                ...RESERVATION_STATUS_OPTIONS.map((option) => ({
                  value: option.value,
                  label: option.label,
                })),
              ]}
            />
          </label>

          <label htmlFor="reservasi-payment" className="block min-w-0">
            <span className="mb-1.5 block text-xs font-semibold text-dashboard-muted">
              Pembayaran
            </span>

            <FilterSelect
              id="reservasi-payment"
              value={filterPayment}
              onChange={changePayment}
              ariaLabel="Filter pembayaran reservasi"
              options={PAYMENT_STATUS_OPTIONS}
            />
          </label>

          <label htmlFor="reservasi-checkin-from" className="block min-w-0">
            <span className="mb-1.5 block text-xs font-semibold text-dashboard-muted">
              Check-in dari
            </span>

            <input
              id="reservasi-checkin-from"
              type="date"
              value={checkInFrom}
              max={checkInTo || undefined}
              onChange={(event) => setCheckInFrom(event.target.value)}
              className="h-10 w-full min-w-0 rounded-md border border-dashboard-line bg-surface-field px-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/40"
            />
          </label>

          <label htmlFor="reservasi-checkin-to" className="block min-w-0">
            <span className="mb-1.5 block text-xs font-semibold text-dashboard-muted">
              Sampai
            </span>

            <input
              id="reservasi-checkin-to"
              type="date"
              value={checkInTo}
              min={checkInFrom || undefined}
              onChange={(event) => setCheckInTo(event.target.value)}
              className="h-10 w-full min-w-0 rounded-md border border-dashboard-line bg-surface-field px-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/40"
            />
          </label>
        </div>
      </section>

      <section className="mt-4">
        {error ? (
          <div className="rounded-2xl border border-dashboard-line bg-white px-[23px] py-[32px] text-center">
            <p className="text-[13px] text-danger">{error}</p>

            <button
              type="button"
              onClick={loadReservations}
              className="mt-4 h-10 rounded-md bg-brand px-[18px] text-[12px] font-bold leading-[18px] text-white transition hover:bg-brand-hover focus:outline-none focus:ring-2 focus:ring-brand/40"
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <>
            <ReservationsTable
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
                    onClick={() =>
                      setPage((current) => Math.max(1, current - 1))
                    }
                    disabled={currentPage <= 1}
                    className="h-9 rounded-md bg-surface-field px-[14px] text-[12px] font-bold leading-[18px] text-ink transition hover:bg-brand-soft focus:outline-none focus:ring-2 focus:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Sebelumnya
                  </button>

                  <span className="text-[12px] font-semibold leading-[18px] text-dashboard-ink">
                    {currentPage} / {totalPages}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setPage((current) => Math.min(totalPages, current + 1))
                    }
                    disabled={currentPage >= totalPages}
                    className="h-9 rounded-md bg-surface-field px-[14px] text-[12px] font-bold leading-[18px] text-ink transition hover:bg-brand-soft focus:outline-none focus:ring-2 focus:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <ReservationDetailDrawer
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
        title={`Catat pembayaran tunai ${formatRupiah(
          pendingCashPayment?.total_price ?? 0
        )} untuk ${pendingCashPayment?.booking_code ?? ''}?`}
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