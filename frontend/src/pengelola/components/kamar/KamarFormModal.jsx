import { useEffect, useState } from 'react'
import { listTipeKamar } from '../../services/tipeKamarService'
import { KAMAR_STATUS_OPTIONS } from '../../services/kamarService'
import FilterSelect from '../ui/FilterSelect'

function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(value) || 0)
}

const EMPTY_FORM = {
  name: '',
  tipeKamar: '',
  nomorKamar: '',
  hargaPermalam: '',
  status: 'Aktif',
  foto: '',
}

function validate(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Nama kamar wajib diisi.'
  if (!values.tipeKamar) errors.tipeKamar = 'Tipe kamar wajib dipilih.'
  if (!values.nomorKamar.trim()) errors.nomorKamar = 'Nomor kamar wajib diisi.'
  if (!values.hargaPermalam || Number(values.hargaPermalam) <= 0) errors.hargaPermalam = 'Harga harus lebih dari 0.'
  if (!values.status) errors.status = 'Status wajib dipilih.'
  return errors
}

export default function KamarFormModal({ open, initial, onClose, onSubmit }) {
  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [fotoError, setFotoError] = useState('')
  const tipeKamarOptions = listTipeKamar()

  useEffect(() => {
    if (open) {
      if (initial) {
        const selectedType = tipeKamarOptions.find((item) => item.tipeKamar === initial.tipeKamar)
        setValues({
          ...EMPTY_FORM,
          ...initial,
          name: initial.name ?? `Kamar ${initial.nomorKamar ?? ''}`.trim(),
          tipeKamar: initial.tipeKamar,
          hargaPermalam: initial.hargaPermalam ?? selectedType?.hargaPermalam ?? '',
          foto: initial.foto ?? '',
        })
      } else {
        setValues(EMPTY_FORM)
      }
      setErrors({})
      setFotoError('')
    }
  }, [open, initial])

  if (!open) return null

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  function handleTypeChange(value) {
    const selectedType = tipeKamarOptions.find((item) => item.tipeKamar === value)
    setValues((current) => ({
      ...current,
      tipeKamar: value,
      hargaPermalam: selectedType ? String(selectedType.hargaPermalam) : '',
    }))
    setErrors((current) => ({ ...current, tipeKamar: '', hargaPermalam: '' }))
  }

  function handleFotoChange(event) {
    const file = event.target.files?.[0]
    if (!file) return
    setFotoError('')
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setFotoError('Format foto harus JPG atau PNG.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setFotoError('Ukuran foto maksimal 2 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      update('foto', String(reader.result))
    }
    reader.readAsDataURL(file)
  }

  function submit(event) {
    event.preventDefault()
    const nextErrors = validate(values)
    if (Object.keys(nextErrors).length > 0 || fotoError) {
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
          <h2 className="font-display text-[18px] font-bold leading-[27px] text-ink">
            {initial ? 'Edit Kamar' : 'Tambah Kamar'}
          </h2>
          <p className="mt-[2px] text-[11px] leading-[16.5px] text-dashboard-muted">
            Isi data kamar dengan lengkap.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1 sm:col-span-2">
              <span className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Nama kamar</span>
              <input
                type="text"
                placeholder="Contoh: Kamar 101"
                value={values.name}
                onChange={(event) => update('name', event.target.value)}
                className={inputClass}
              />
              {errors.name && <span className="text-[11px] leading-[16.5px] text-danger">{errors.name}</span>}
            </label>

            <label className="grid gap-1">
              <span className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Tipe kamar</span>
              <FilterSelect
                id="kamar-tipe"
                value={values.tipeKamar}
                onChange={handleTypeChange}
                ariaLabel="Pilih tipe kamar"
                className="w-full"
                options={[
                  { value: '', label: 'Pilih tipe kamar' },
                  ...tipeKamarOptions.map((option) => ({
                    value: option.tipeKamar,
                    label: option.tipeKamar,
                  })),
                ]}
              />
              {errors.tipeKamar && <span className="text-[11px] leading-[16.5px] text-danger">{errors.tipeKamar}</span>}
            </label>

            <label className="grid gap-1">
              <span className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Nomor kamar</span>
              <input
                type="text"
                placeholder="Contoh: 101"
                value={values.nomorKamar}
                onChange={(event) => update('nomorKamar', event.target.value)}
                className={inputClass}
              />
              {errors.nomorKamar && <span className="text-[11px] leading-[16.5px] text-danger">{errors.nomorKamar}</span>}
            </label>

            <label className="grid gap-1">
              <span className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Harga per malam</span>
              <input
                type="text"
                readOnly
                value={values.hargaPermalam ? formatRupiah(values.hargaPermalam) : ''}
                className={`${inputClass} bg-dashboard-soft cursor-not-allowed`}
              />
              {errors.hargaPermalam && <span className="text-[11px] leading-[16.5px] text-danger">{errors.hargaPermalam}</span>}
            </label>

            <label className="grid gap-1">
              <span className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Status</span>
              <FilterSelect
                id="kamar-status"
                value={values.status}
                onChange={(value) => update('status', value)}
                ariaLabel="Pilih status kamar"
                className="w-full"
                options={KAMAR_STATUS_OPTIONS.map((option) => ({
                  value: typeof option === 'string' ? option : option.value,
                  label: typeof option === 'string' ? option : option.label,
                }))}
              />
              {errors.status && <span className="text-[11px] leading-[16.5px] text-danger">{errors.status}</span>}
            </label>
          </div>

          <div className="mt-4 grid gap-2">
            <span className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Foto kamar</span>
            <label className="flex cursor-pointer items-center justify-center rounded-md border border-dashed border-line px-4 py-6 text-[12px] text-dashboard-muted transition hover:bg-dashboard-soft">
              <input
                type="file"
                accept="image/jpeg,image/png"
                onChange={handleFotoChange}
                className="hidden"
              />
              {values.foto ? 'Ganti foto' : 'Upload foto (JPG/PNG, maks. 2 MB)'}
            </label>
            {fotoError && <span className="text-[11px] leading-[16.5px] text-danger">{fotoError}</span>}
            {values.foto && (
              <div className="mt-2 overflow-hidden rounded-2xl border border-dashboard-line">
                <img src={values.foto} alt="Preview foto kamar" className="h-40 w-full object-cover" />
              </div>
            )}
          </div>
        </div>

        <div className="shrink-0 flex justify-end gap-3 border-t border-dashboard-line px-6 py-4">
          <button type="button" onClick={onClose} className="h-10 rounded-md bg-surface-field px-[18px] text-[12px] font-bold leading-[18px] text-ink transition hover:bg-brand-soft focus:outline-none focus:ring-2 focus:ring-brand/40">
            Batal
          </button>
          <button type="submit" className="h-10 rounded-md bg-brand px-[18px] text-[12px] font-bold leading-[18px] text-white transition hover:bg-brand-hover focus:outline-none focus:ring-2 focus:ring-brand/40">
            Simpan
          </button>
        </div>
      </form>
    </div>
  )
}