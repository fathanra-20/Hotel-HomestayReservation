import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Toast from '../components/ui/Toast'
import KamarDetailModal from '../components/kamar/KamarDetailModal'
import KamarFormModal from '../components/kamar/KamarFormModal'
import KamarTable from '../components/kamar/KamarTable'
import DashboardLayout from '../layouts/DashboardLayout'
import { listTipeKamar } from '../services/tipeKamarService'
import {
  createKamar,
  deleteKamar,
  listKamar,
  updateKamar,
} from '../services/kamarService'

const PAGE_SIZE = 8

export default function KamarPage() {
  const navigate = useNavigate()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [detail, setDetail] = useState(null)
  const [toast, setToast] = useState('')
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [page, setPage] = useState(1)

  const tipeOptions = listTipeKamar()

  function load() {
    setLoading(true)
    setError('')
    window.setTimeout(() => {
      try {
        setRows(listKamar())
      } catch {
        setError('Gagal memuat data kamar.')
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

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const matchSearch = row.nomorKamar.toLowerCase().includes(search.trim().toLowerCase())
      const matchType = filterType === 'all' || row.tipeKamar === filterType
      const matchStatus = filterStatus === 'all' || row.status === filterStatus
      return matchSearch && matchType && matchStatus
    })
  }, [rows, search, filterType, filterStatus])

  const total = filteredRows.length
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * PAGE_SIZE
  const endIndex = Math.min(startIndex + PAGE_SIZE, total)
  const paginatedRows = filteredRows.slice(startIndex, endIndex)

  useEffect(() => {
    setPage(1)
  }, [search, filterType, filterStatus])

  function refresh() {
    setRows(listKamar())
  }

  function openCreate() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(item) {
    setEditing(item)
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setEditing(null)
  }

  function handleSubmit(values) {
    try {
      if (editing) {
        updateKamar(editing.id, values)
        setToast('Data Berhasil Di Simpan')
      } else {
        createKamar(values)
        setToast('Data Berhasil Di Simpan')
      }
      closeForm()
      refresh()
    } catch (err) {
      setToast(err?.message || 'Gagal menyimpan data kamar.')
    }
  }

  function handleDelete(item) {
    setDeleting(item)
  }

  function confirmDelete() {
    if (!deleting) return
    try {
      deleteKamar(deleting.id)
      setDeleting(null)
      refresh()
      setToast('Data Berhasil Di Hapus')
    } catch (err) {
      setDeleting(null)
      setToast(err?.message || 'Gagal menghapus data kamar.')
    }
  }

  function resetFilters() {
    setSearch('')
    setFilterType('all')
    setFilterStatus('all')
  }

  return (
    <DashboardLayout title="Kamar" activeNav="kamar">
      <section>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-[30px] font-bold leading-[45px] text-dashboard-ink">Kamar</h1>
            <p className="mt-[4px] text-[14px] font-normal leading-[21px] text-dashboard-muted">
              Kelola unit kamar, tipe, harga, dan status.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="h-10 w-fit rounded-full bg-brand px-[18px] text-[12px] font-bold leading-[18px] text-white transition hover:bg-brand-hover"
          >
            Tambah Kamar
          </button>
        </div>
      </section>

      <section className="mt-6 rounded-[24px] border border-dashboard-line bg-white p-4 sm:p-5">
        <div className="grid gap-4 items-end md:grid-cols-[minmax(0,1fr)_180px_160px_auto]">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Cari kamar</span>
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
                placeholder="Cari nomor kamar..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand/30"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Tipe Kamar</span>
            <div className="relative">
              <select
                value={filterType}
                onChange={(event) => setFilterType(event.target.value)}
                className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-9 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/30"
              >
                <option value="all">Semua tipe kamar</option>
                {tipeOptions.map((option) => (
                  <option key={option.id} value={option.tipeKamar}>{option.tipeKamar}</option>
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
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Status</span>
            <div className="relative">
              <select
                value={filterStatus}
                onChange={(event) => setFilterStatus(event.target.value)}
                className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-9 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/30"
              >
                <option value="all">Semua</option>
                <option value="Aktif">Aktif</option>
                <option value="Maintenance">Maintenance</option>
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

          <button
            type="button"
            onClick={resetFilters}
            className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Reset
          </button>
        </div>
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
            <KamarTable
              rows={paginatedRows}
              loading={loading}
              onEdit={openEdit}
              onDelete={handleDelete}
              onDetail={setDetail}
            />

            {!loading && total > 0 && (
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[12px] font-normal leading-[18px] text-dashboard-muted">
                  Menampilkan {startIndex + 1}-{endIndex} dari {total} kamar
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

      <KamarFormModal open={formOpen} initial={editing} onClose={closeForm} onSubmit={handleSubmit} />
      <KamarDetailModal open={Boolean(detail)} item={detail} onClose={() => setDetail(null)} />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus kamar?"
        message={`Kamar ${deleting?.nomorKamar ?? ''} akan dihapus permanen.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
      <Toast message={toast} />
    </DashboardLayout>
  )
}