import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PembayaranStatCards from '../components/pembayaran/PembayaranStatCards'
import PembayaranTable from '../components/pembayaran/PembayaranTable'
import { PAYMENT_METHOD_OPTIONS } from '../constants/paymentMethod'
import { PAYMENT_STATUS_OPTIONS, PAYMENT_STATUS_VALUES } from '../constants/paymentStatus'
import DashboardLayout from '../layouts/DashboardLayout'
import { listPembayaran } from '../services/pembayaranService'

const PAGE_SIZE = 8
const SIMULASI_NOTE = 'Pembayaran bersifat simulasi dan tidak melibatkan uang sungguhan.'

function transactionDay(value) {
  return String(value ?? '').slice(0, 10)
}

export default function PembayaranPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const statusParam = searchParams.get('status')

  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState(() =>
    PAYMENT_STATUS_VALUES.includes(statusParam) ? statusParam : 'all'
  )
  const [filterMethod, setFilterMethod] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [page, setPage] = useState(1)

  async function load() {
    setLoading(true)
    setError('')
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 500))
      const data = await listPembayaran()
      setRows(data)
    } catch {
      setError('Gagal memuat data pembayaran.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    const next = PAYMENT_STATUS_VALUES.includes(statusParam) ? statusParam : 'all'
    setFilterStatus((current) => (current === next ? current : next))
  }, [statusParam])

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
    dateFrom && dateTo && dateTo <= dateFrom
      ? 'Tanggal akhir harus setelah tanggal awal.'
      : ''

  const filteredRows = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    return rows.filter((row) => {
      const matchSearch =
        !keyword ||
        String(row.booking_code ?? '').toLowerCase().includes(keyword) ||
        String(row.user_name ?? '').toLowerCase().includes(keyword)
      const matchStatus = filterStatus === 'all' || row.status === filterStatus
      const matchMethod = filterMethod === 'all' || row.method === filterMethod

      let matchDate = true
      if (!dateError) {
        const day = transactionDay(row.created_at)
        if (dateFrom && day < dateFrom) matchDate = false
        if (dateTo && day > dateTo) matchDate = false
      }

      return matchSearch && matchStatus && matchMethod && matchDate
    })
  }, [rows, search, filterStatus, filterMethod, dateFrom, dateTo, dateError])

  const stats = useMemo(() => {
    return rows.reduce(
      (acc, row) => {
        const amount = Number(row.amount) || 0
        if (row.status === 'paid') {
          acc.totalPendapatan += amount
          acc.transaksiLunas += 1
        } else if (row.status === 'pending') {
          acc.menungguPembayaran += 1
        }
        if (row.method === 'tunai') {
          acc.pembayaranTunai += 1
        }
        return acc
      },
      { totalPendapatan: 0, transaksiLunas: 0, menungguPembayaran: 0, pembayaranTunai: 0 }
    )
  }, [rows])

  const total = filteredRows.length
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * PAGE_SIZE
  const endIndex = Math.min(startIndex + PAGE_SIZE, total)
  const paginatedRows = filteredRows.slice(startIndex, endIndex)

  useEffect(() => {
    setPage(1)
  }, [search, filterStatus, filterMethod, dateFrom, dateTo])

  function resetFilters() {
    setSearch('')
    setFilterStatus('all')
    setFilterMethod('all')
    setDateFrom('')
    setDateTo('')
    setPage(1)
    setSearchParams(new URLSearchParams(), { replace: true })
  }

  return (
    <DashboardLayout title="Pembayaran" activeNav="pembayaran">
      <div className="flex flex-col gap-4">
        <section>
          <h1 className="text-[30px] font-bold leading-[45px] text-dashboard-ink">Kelola Pembayaran</h1>
          <p className="mt-[4px] text-[14px] font-normal leading-[21px] text-dashboard-muted">
            Pantau seluruh pembayaran pelanggan. Halaman ini hanya untuk melihat data.
          </p>
          <p className="mt-[6px] inline-flex rounded-full bg-dashboard-soft px-[12px] py-[4px] text-[12px] font-medium leading-[18px] text-dashboard-deep">
            {SIMULASI_NOTE}
          </p>
        </section>

        <PembayaranStatCards stats={stats} loading={loading} />

        <section className="rounded-[24px] border border-dashboard-line bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-dashboard-ink">Filter Pembayaran</h2>
              {dateError && (
                <p className="text-xs text-danger" aria-live="polite">Tanggal akhir harus setelah tanggal awal.</p>
              )}
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Reset
            </button>
          </div>

          <div className="grid grid-cols-[minmax(0,1.8fr)_minmax(0,1.1fr)_minmax(0,1.1fr)_minmax(0,1.2fr)_minmax(0,1.2fr)] gap-3 items-start">
          <div className="min-w-0">
            <label htmlFor="pembayaran-search" className="mb-1.5 block text-xs font-semibold text-dashboard-muted">
              Pencarian
            </label>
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
                id="pembayaran-search"
                type="text"
                aria-label="Cari pembayaran"
                placeholder="Kode booking atau nama..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-10 w-full min-w-0 rounded-full border border-dashboard-line bg-surface-field px-4 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand/40"
              />
            </div>
          </div>

          <div className="min-w-0">
            <label htmlFor="pembayaran-status" className="mb-1.5 block text-xs font-semibold text-dashboard-muted">
              Status
            </label>
            <div className="relative">
              <select
                id="pembayaran-status"
                aria-label="Filter status"
                value={filterStatus}
                onChange={(event) => changeStatus(event.target.value)}
                className="h-10 w-full min-w-0 appearance-none truncate rounded-full border border-dashboard-line bg-surface-field px-3 pr-9 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/40"
              >
                <option value="all">Semua status</option>
                {PAYMENT_STATUS_OPTIONS.map((option) => (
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
          </div>

          <div className="min-w-0">
            <label htmlFor="pembayaran-method" className="mb-1.5 block text-xs font-semibold text-dashboard-muted">
              Metode
            </label>
            <div className="relative">
              <select
                id="pembayaran-method"
                aria-label="Filter metode"
                value={filterMethod}
                onChange={(event) => setFilterMethod(event.target.value)}
                className="h-10 w-full min-w-0 appearance-none truncate rounded-full border border-dashboard-line bg-surface-field px-3 pr-9 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/40"
              >
                <option value="all">Semua metode</option>
                {PAYMENT_METHOD_OPTIONS.map((option) => (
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
          </div>

          <div className="min-w-0">
            <label htmlFor="pembayaran-date-from" className="mb-1.5 block text-xs font-semibold text-dashboard-muted">
              Dari
            </label>
            <input
              id="pembayaran-date-from"
              type="date"
              aria-label="Dari"
              title="Dari"
              value={dateFrom}
              max={dateTo || undefined}
              onChange={(event) => setDateFrom(event.target.value)}
              className="h-10 w-full min-w-0 rounded-full border border-dashboard-line bg-surface-field px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/40"
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="pembayaran-date-to" className="mb-1.5 block text-xs font-semibold text-dashboard-muted">
              Sampai
            </label>
            <input
              id="pembayaran-date-to"
              type="date"
              aria-label="Sampai"
              title="Sampai"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={(event) => setDateTo(event.target.value)}
              aria-invalid={dateError ? true : undefined}
              className={`h-10 w-full min-w-0 rounded-full bg-surface-field px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/40 ${
                dateError ? 'border border-danger' : 'border border-dashboard-line'
              }`}
            />
          </div>
          </div>

          </section>

        <section>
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
            <PembayaranTable rows={paginatedRows} loading={loading} />

            {!loading && total > 0 && (
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[12px] font-normal leading-[18px] text-dashboard-muted">
                  Menampilkan {startIndex + 1}-{endIndex} dari {total} pembayaran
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
      </div>
    </DashboardLayout>
  )
}
