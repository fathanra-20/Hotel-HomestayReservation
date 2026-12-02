import { useEffect, useState } from 'react'
import { listFasilitas } from '../../services/fasilitasService'

const EMPTY_FORM = {
  tipeKamar: '',
  jumlahKamar: '',
  hargaPermalam: '',
  fasilitas: [],
}

function formatRupiah(value) {
  const digits = String(value ?? '').replace(/\D/g, '')
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

function validate(values) {
  const errors = {}
  if (!values.tipeKamar) errors.tipeKamar = 'Tipe kamar wajib dipilih.'
  if (!values.jumlahKamar || Number(values.jumlahKamar) <= 0) errors.jumlahKamar = 'Jumlah kamar harus lebih dari 0.'
  if (!values.hargaPermalam || Number(values.hargaPermalam) <= 0) errors.hargaPermalam = 'Harga harus lebih dari 0.'
  return errors
}

export default function TipeKamarFormModal({ open, initial, onClose, onSubmit }) {
  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (open) {
      setValues(
        initial
          ? {
              ...EMPTY_FORM,
              ...initial,
              fasilitas: initial.fasilitas ?? [],
              hargaPermalam: initial.hargaPermalam != null ? String(initial.hargaPermalam) : '',
            }
          : EMPTY_FORM,
      )
      setErrors({})
    }
  }, [open, initial])

  if (!open) return null

  const fasilitasOptions = listFasilitas().map((item) => item.name)

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  function toggleFacility(item) {
    setValues((current) => ({
      ...current,
      fasilitas: current.fasilitas.includes(item)
        ? current.fasilitas.filter((facility) => facility !== item)
        : [...current.fasilitas, item],
    }))
  }

  function submit(event) {
    event.preventDefault()
    const nextErrors = validate(values)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    onSubmit(values)
  }

  const inputClass = 'h-10 w-full rounded-[12px] border border-slate-200 px-[14px] text-[13px] leading-[19.5px] text-dashboard-ink placeholder:text-dashboard-muted/70 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-dashboard-ink/40 px-4 py-6">
      <form onSubmit={submit} className="flex max-h-[90vh] w-full max-w-[620px] flex-col overflow-hidden rounded-[24px] border border-dashboard-line bg-white shadow-xl">
        <div className="shrink-0 border-b border-dashboard-line px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-[18px] font-bold leading-[27px] text-dashboard-ink">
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
              {errors.tipeKamar && <span className="text-[11px] leading-[16.5px] text-[#B91C1C]">{errors.tipeKamar}</span>}
            </label>

            <label className="grid gap-1">
              <span className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Jumlah Kamar</span>
              <input
                type="number"
                inputMode="numeric"
                min="1"
                step="1"
                placeholder="Contoh: 10"
                value={values.jumlahKamar}
                onChange={(event) => update('jumlahKamar', event.target.value.replace(/\D/g, ''))}
                className={inputClass}
              />
              {errors.jumlahKamar && <span className="text-[11px] leading-[16.5px] text-[#B91C1C]">{errors.jumlahKamar}</span>}
            </label>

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
              {errors.hargaPermalam && <span className="text-[11px] leading-[16.5px] text-[#B91C1C]">{errors.hargaPermalam}</span>}
            </label>
          </div>

          <fieldset className="mt-4 grid gap-2">
            <legend className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">Fasilitas</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {fasilitasOptions.map((facility) => {
                const checked = values.fasilitas.includes(facility)
                return (
                  <label
                    key={facility}
                    className={`flex items-center gap-2 rounded-[10px] border px-[10px] py-[8px] text-[12px] leading-[18px] transition ${
                      checked
                        ? 'border-blue-400 bg-blue-50/60 text-dashboard-ink'
                        : 'border-slate-200 text-dashboard-ink hover:bg-dashboard-soft'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFacility(facility)}
                      className="h-4 w-4 rounded border-slate-200 text-blue-600 focus:ring-blue-500/30"
                    />
                    {facility}
                  </label>
                )
              })}
            </div>
          </fieldset>
        </div>

        <div className="shrink-0 flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-full bg-dashboard-soft px-[18px] text-[12px] font-bold leading-[18px] text-dashboard-deep transition hover:bg-dashboard-line"
          >
            Batal
          </button>
          <button
            type="submit"
            className="h-10 rounded-full bg-brand px-[18px] text-[12px] font-bold leading-[18px] text-white transition hover:bg-brand-hover"
          >
            Simpan
          </button>
        </div>
      </form>
    </div>
  )
}