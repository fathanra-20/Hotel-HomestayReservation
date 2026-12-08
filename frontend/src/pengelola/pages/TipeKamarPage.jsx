import { useEffect, useState } from 'react'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Toast from '../components/ui/Toast'
import TipeKamarDetailModal from '../components/tipe-kamar/TipeKamarDetailModal'
import TipeKamarFormModal from '../components/tipe-kamar/TipeKamarFormModal'
import TipeKamarTable from '../components/tipe-kamar/TipeKamarTable'
import DashboardLayout from '../layouts/DashboardLayout'
import {
  createTipeKamar,
  deleteTipeKamar,
  listTipeKamar,
  updateTipeKamar,
} from '../services/tipeKamarService'

export default function TipeKamarPage() {
  const [rows, setRows] = useState(() => listTipeKamar())
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [detail, setDetail] = useState(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 3000)
    return () => window.clearTimeout(timer)
  }, [toast])

  function refresh() {
    setRows(listTipeKamar())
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
    if (editing) {
      updateTipeKamar(editing.id, values)
    } else {
      createTipeKamar(values)
    }
    closeForm()
    refresh()
    setToast('Data Berhasil Di Simpan')
  }

  function handleDelete(item) {
    setDeleting(item)
  }

  function confirmDelete() {
    if (!deleting) return
    deleteTipeKamar(deleting.id)
    setDeleting(null)
    refresh()
    setToast('Data Berhasil Di Hapus')
  }

  return (
    <DashboardLayout title="Tipe Kamar" activeNav="tipe-kamar">
      <section>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="font-display text-[30px] font-bold leading-[45px] text-dashboard-ink">Tipe Kamar</h1>
            <p className="mt-[4px] text-[14px] font-normal leading-[21px] text-dashboard-muted">
              Kelola tipe kamar, tarif, kapasitas, dan fasilitas.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="h-10 w-fit rounded-md bg-brand px-[18px] text-[12px] font-bold leading-[18px] text-white transition hover:bg-brand-hover focus:outline-none focus:ring-2 focus:ring-brand/40"
          >
            Tambah Tipe Kamar
          </button>
        </div>
      </section>

      <section className="mt-6">
        <TipeKamarTable rows={rows} onEdit={openEdit} onDelete={handleDelete} onDetail={setDetail} />
      </section>

      <TipeKamarFormModal open={formOpen} initial={editing} onClose={closeForm} onSubmit={handleSubmit} />
      <TipeKamarDetailModal open={Boolean(detail)} item={detail} onClose={() => setDetail(null)} />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus Tipe Kamar?"
        message={`Tipe kamar ${deleting?.tipeKamar ?? ''} akan dihapus permanen.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
      <Toast message={toast} />
    </DashboardLayout>
  )
}
