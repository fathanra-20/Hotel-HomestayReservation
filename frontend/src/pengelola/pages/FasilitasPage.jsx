import { useEffect, useMemo, useState } from 'react'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Toast from '../components/ui/Toast'
import FasilitasFormModal from '../components/fasilitas/FasilitasFormModal'
import FasilitasTipeKamarModal from '../components/fasilitas/FasilitasTipeKamarModal'
import FasilitasTable from '../components/fasilitas/FasilitasTable'
import DashboardLayout from '../layouts/DashboardLayout'
import {
  createFasilitas,
  deleteFasilitas,
  listFasilitas,
  updateFasilitas,
  updateFasilitasUsage,
} from '../services/fasilitasService'
import { listTipeKamar } from '../services/tipeKamarService'

const PAGE_SIZE = 8

export default function FasilitasPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [managing, setManaging] = useState(null)
  const [toast, setToast] = useState('')
  const [toastType, setToastType] = useState('success')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  function showToast(message, type = 'success') {
    setToastType(type)
    setToast(message)
  }

  function load() {
    setLoading(true)
    setError('')
    window.setTimeout(() => {
      try {
        setRows(listFasilitas())
      } catch {
        setError('Gagal memuat data fasilitas.')
      } finally {
        setLoading(false)
      }
    }, 500)
  }

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Kelola Fasilitas - RISE'
    return () => {
      document.title = previousTitle
    }
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 3000)
    return () => window.clearTimeout(timer)
  }, [toast])

  const filteredRows = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    return rows.filter((row) => row.name.toLowerCase().includes(keyword))
  }, [rows, search])

  const total = filteredRows.length
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * PAGE_SIZE
  const endIndex = Math.min(startIndex + PAGE_SIZE, total)
  const paginatedRows = filteredRows.slice(startIndex, endIndex)

  useEffect(() => {
    setPage(1)
  }, [search])

  function refresh() {
    setRows(listFasilitas())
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

  function openManageRoomTypes(item) {
    setManaging(item)
  }

  function closeManageRoomTypes() {
    setManaging(null)
  }

  async function handleSaveUsage(tipeKamarIds) {
    if (!managing) return
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 400))
      updateFasilitasUsage(managing.id, tipeKamarIds)
      setManaging(null)
      refresh()
      showToast('Pengaturan tipe kamar berhasil disimpan.')
    } catch (err) {
      showToast(err?.message || 'Gagal menyimpan pengaturan tipe kamar.', 'error')
    }
  }

  async function handleSubmit(values) {
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 400))
      if (editing) {
        updateFasilitas(editing.id, values)
      } else {
        createFasilitas(values)
      }
      closeForm()
      refresh()
      showToast('Fasilitas berhasil disimpan.')
    } catch (err) {
      showToast(err?.message || 'Gagal menyimpan data fasilitas.', 'error')
    }
  }

  function handleDelete(item) {
    setDeleting(item)
  }

  function confirmDelete() {
    if (!deleting) return
    try {
      deleteFasilitas(deleting.id)
      setDeleting(null)
      refresh()
      showToast('Data Berhasil Di Hapus')
    } catch (err) {
      setDeleting(null)
      showToast(err?.message || 'Gagal menghapus data fasilitas.', 'error')
    }
  }

  function resetSearch() {
    setSearch('')
  }

  const deleteMessage = deleting
    ? deleting.room_types_count > 0
      ? `Fasilitas ini dipakai oleh ${deleting.room_types_count} tipe kamar. Menghapus akan melepasnya dari tipe tersebut.`
      : `Fasilitas ${deleting.name} akan dihapus permanen.`
    : ''

  const tipeKamarOptions = useMemo(() => listTipeKamar(), [rows])

  return (
    <DashboardLayout title="Fasilitas" activeNav="fasilitas">
      <section>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="font-display text-[30px] font-bold leading-[45px] text-dashboard-ink">Kelola Fasilitas</h1>
            <p className="mt-[4px] text-[14px] font-normal leading-[21px] text-dashboard-muted">
              Atur daftar fasilitas yang dapat dipasang pada tipe kamar.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="h-10 w-fit rounded-md bg-brand px-[18px] text-[12px] font-bold leading-[18px] text-white transition hover:bg-brand-hover focus:outline-none focus:ring-2 focus:ring-brand/40"
          >
            Tambah Fasilitas
          </button>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-dashboard-line bg-white p-4 sm:p-5">
        <div className="grid gap-4 items-end md:grid-cols-[minmax(0,1fr)_auto]">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Cari fasilitas</span>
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
                placeholder="Cari nama fasilitas..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-10 w-full rounded-md border border-line bg-surface-field pl-9 pr-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand/40"
              />
            </div>
          </label>

          <button
            type="button"
            onClick={resetSearch}
            className="h-10 rounded-md border border-line bg-transparent px-4 text-sm font-medium text-ink transition hover:bg-brand-soft focus:outline-none focus:ring-2 focus:ring-brand/40"
          >
            Reset
          </button>
        </div>
      </section>

      <section className="mt-6">
        {error ? (
          <div className="rounded-2xl border border-dashboard-line bg-white px-[23px] py-[32px] text-center">
            <p className="text-[13px] text-danger">{error}</p>
            <button
              type="button"
              onClick={load}
              className="mt-4 h-10 rounded-md bg-brand px-[18px] text-[12px] font-bold leading-[18px] text-white transition hover:bg-brand-hover focus:outline-none focus:ring-2 focus:ring-brand/40"
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <>
            <FasilitasTable
              rows={paginatedRows}
              loading={loading}
              startIndex={startIndex}
              onEdit={openEdit}
              onDelete={handleDelete}
              onManageRoomTypes={openManageRoomTypes}
            />

            {!loading && total > 0 && (
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[12px] font-normal leading-[18px] text-dashboard-muted">
                  Menampilkan {startIndex + 1}-{endIndex} dari {total} fasilitas
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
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
                    onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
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

      <FasilitasFormModal
        open={formOpen}
        initial={editing}
        existing={rows}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />
      <FasilitasTipeKamarModal
        open={Boolean(managing)}
        facility={managing}
        tipeKamarOptions={tipeKamarOptions}
        onClose={closeManageRoomTypes}
        onSubmit={handleSaveUsage}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus fasilitas?"
        message={deleteMessage}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
      <Toast message={toast} tone={toastType} />
    </DashboardLayout>
  )
}
