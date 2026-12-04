import { useEffect, useState } from 'react'

const MAX_IMAGE_SIZE = 2 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png']

const EMPTY_FORM = {
  tipeKamar: '',
  hargaPermalam: '',
  description: '',
  capacity: '',
  image: '',
  fasilitas: [],
}

function formatRupiah(value) {
  const digits = String(value ?? '').replace(/\D/g, '')
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

function validate(values) {
  const errors = {}
  if (!values.tipeKamar) errors.tipeKamar = 'Tipe kamar wajib diisi.'
  if (!values.hargaPermalam || Number(values.hargaPermalam) <= 0) errors.hargaPermalam = 'Harga harus lebih dari 0.'
  if (!values.capacity || Number(values.capacity) <= 0) errors.capacity = 'Kapasitas tamu harus lebih dari 0.'
  return errors
}

export default function TipeKamarFormModal({ open, initial, onClose, onSubmit }) {
  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [imageError, setImageError] = useState('')

  useEffect(() => {
    if (open) {
      setValues(
        initial
          ? {
              ...EMPTY_FORM,
              ...initial,
              fasilitas: initial.fasilitas ?? [],
              hargaPermalam: initial.hargaPermalam != null ? String(initial.hargaPermalam) : '',
              capacity: initial.capacity != null ? String(initial.capacity) : '',
              description: initial.description ?? '',
              image: initial.image ?? '',
            }
          : EMPTY_FORM,
      )
      setErrors({})
      setImageError('')
    }
  }, [open, initial])

  if (!open) return null

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setImageError('')
    if (!ALLOWED_TYPES.includes(file.type)) {
      setImageError('Format foto harus JPG atau PNG.')
      return
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setImageError('Ukuran foto maksimal 2 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setValues((current) => ({ ...current, image: String(reader.result ?? '') }))
    }
    reader.readAsDataURL(file)
  }

  function submit(event) {
    event.preventDefault()
    const nextErrors = validate(values)
    if (Object.keys(nextErrors).length > 0 || imageError) {
      setErrors(nextErrors)
      return
    }
    onSubmit(values)
  }

  const inputClass = 'h-10 w-full rounded-md border border-line bg-surface-field px-[14px] text-[13px] leading-[19.5px] text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-dashboard-ink/40 px-4 py-6">
      <form onSubmit={submit} className="flex max-h-[90vh] w-full max-w-[620px] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xl">
        <div className="shrink-0 border-b border-dashboard-line px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-[18px] font-bold leading-[27px] text-ink">
                {initial ? 'Edit Tipe Kamar' : 'Tambah Tipe Kamar'}
              </h2>
              <p className="mt-[2px] text-[11px] leading-[16.5px] text-dashboard-muted">
                Isi data tipe kamar dengan lengkap.
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1">
              <span className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Tipe Kamar</span>
              <input
                type="text"
                placeholder="Contoh: Deluxe"
                value={values.tipeKamar}
                disabled={Boolean(initial)}
                readOnly={Boolean(initial)}
                onChange={(event) => update('tipeKamar', event.target.value)}
                className={`${inputClass} ${initial ? 'bg-dashboard-soft cursor-not-allowed' : ''}`}
              />
              {errors.tipeKamar && <span className="text-[11px] leading-[16.5px] text-danger">{errors.tipeKamar}</span>}
            </label>

            <label className="grid gap-1">
              <span className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Kapasitas (Tamu)</span>
              <input
                type="number"
                inputMode="numeric"
                min="1"
                step="1"
                placeholder="Contoh: 2"
                value={values.capacity}
                onChange={(event) => update('capacity', event.target.value.replace(/\D/g, ''))}
                className={inputClass}
              />
              {errors.capacity && <span className="text-[11px] leading-[16.5px] text-danger">{errors.capacity}</span>}
            </label>

            {initial && (
              <label className="grid gap-1">
                <span className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Jumlah Kamar</span>
                <input
                  type="number"
                  value={initial.jumlahKamar ?? 0}
                  readOnly
                  disabled
                  className={`${inputClass} bg-dashboard-soft cursor-not-allowed`}
                />
              </label>
            )}

            <label className="grid gap-1 sm:col-span-2">
              <span className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Harga Permalam</span>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[13px] font-semibold text-dashboard-muted">Rp</span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={formatRupiah(values.hargaPermalam)}
                  onChange={(event) => update('hargaPermalam', event.target.value.replace(/\D/g, ''))}
                  className={`${inputClass} pl-10`}
                />
              </div>
              {errors.hargaPermalam && <span className="text-[11px] leading-[16.5px] text-danger">{errors.hargaPermalam}</span>}
            </label>

            <label className="grid gap-1 sm:col-span-2">
              <span className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Deskripsi</span>
              <textarea
                rows="3"
                placeholder="Deskripsi singkat tipe kamar"
                value={values.description}
                onChange={(event) => update('description', event.target.value)}
                className="w-full rounded-md border border-line bg-surface-field px-[14px] py-[10px] text-[13px] leading-[19.5px] text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand"
              />
            </label>

            <div className="mt-4 grid gap-2 sm:col-span-2">
              <span className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Foto tipe kamar</span>
              <label               className="flex cursor-pointer items-center justify-center rounded-md border border-dashed border-line px-4 py-6 text-[12px] text-muted transition hover:bg-brand-soft">
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  onChange={handleImageChange}
                  className="hidden"
                />
                {values.image ? 'Ganti foto' : 'Upload foto (JPG/PNG, maks. 2 MB)'}
              </label>
              {imageError && <span className="text-[11px] leading-[16.5px] text-danger">{imageError}</span>}
              {values.image && (
                <div className="mt-2 overflow-hidden rounded-2xl border border-dashboard-line">
                  <img src={values.image} alt="Preview foto tipe kamar" className="h-40 w-full object-cover" />
                </div>
              )}
            </div>
          </div>

        </div>

        <div className="shrink-0 flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-md bg-surface-field px-[18px] text-[12px] font-bold leading-[18px] text-ink transition hover:bg-brand-soft focus:outline-none focus:ring-2 focus:ring-brand/40"
          >
            Batal
          </button>
          <button
            type="submit"
            className="h-10 rounded-md bg-brand px-[18px] text-[12px] font-bold leading-[18px] text-white transition hover:bg-brand-hover focus:outline-none focus:ring-2 focus:ring-brand/40"
          >
            Simpan
          </button>
        </div>
      </form>
    </div>
  )
}