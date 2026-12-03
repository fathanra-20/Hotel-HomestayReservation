import { useEffect, useRef, useState } from 'react'
import { FACILITY_ICONS } from '../../constants/facilityIcons'

const EMPTY_FORM = {
  name: '',
  icon: '',
}

// NOTE: Validasi ini hanya untuk kenyamanan UX. Validasi sebenarnya dilakukan di backend.
function validate(values, initial, existing) {
  const errors = {}
  const name = String(values.name ?? '').trim()
  if (!name) {
    errors.name = 'Nama fasilitas wajib diisi.'
  } else if (
    existing.some(
      (item) => item.name.trim().toLowerCase() === name.toLowerCase() && item.id !== initial?.id,
    )
  ) {
    errors.name = 'Nama fasilitas sudah digunakan.'
  }
  if (!values.icon) {
    errors.icon = 'Ikon wajib dipilih.'
  }
  return errors
}

export default function FasilitasFormModal({ open, initial, existing = [], onClose, onSubmit }) {
  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const nameRef = useRef(null)
  const iconRefs = useRef([])

  const isEdit = Boolean(initial)
  const hasChanges =
    !isEdit ||
    values.name.trim() !== (initial?.name ?? '') ||
    values.icon !== (initial?.icon ?? '')

  useEffect(() => {
    if (open) {
      setValues(
        initial
          ? { ...EMPTY_FORM, name: initial.name ?? '', icon: initial.icon ?? '' }
          : EMPTY_FORM,
      )
      setErrors({})
      setSaving(false)
    }
  }, [open, initial])

  useEffect(() => {
    if (open) {
      nameRef.current?.focus()
    }
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !saving) {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, saving, onClose])

  if (!open) return null

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  function handleClose() {
    if (saving) return
    onClose()
  }

  function selectIcon(key) {
    update('icon', key)
  }

  function handleIconKeyDown(event, index) {
    const { key } = event
    if (key === ' ' || key === 'Enter') {
      event.preventDefault()
      selectIcon(FACILITY_ICONS[index].key)
      return
    }

    let nextIndex = null
    if (key === 'ArrowRight' || key === 'ArrowDown') {
      nextIndex = (index + 1) % FACILITY_ICONS.length
    } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
      nextIndex = (index - 1 + FACILITY_ICONS.length) % FACILITY_ICONS.length
    }

    if (nextIndex === null) return
    event.preventDefault()
    selectIcon(FACILITY_ICONS[nextIndex].key)
    iconRefs.current[nextIndex]?.focus()
  }

  async function submit(event) {
    event.preventDefault()
    if (saving) return

    const nextErrors = validate(values, initial, existing)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSaving(true)
    try {
      await onSubmit({ name: values.name.trim(), icon: values.icon })
    } finally {
      setSaving(false)
    }
  }

  const selectedIndex = FACILITY_ICONS.findIndex((option) => option.key === values.icon)
  const focusableIndex = selectedIndex >= 0 ? selectedIndex : 0
  const saveDisabled = saving || (isEdit && !hasChanges)

  const inputClass = 'h-10 w-full rounded-md border border-line bg-surface-field px-[14px] text-[13px] leading-[19.5px] text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-dashboard-ink/40 px-4 py-6"
      onClick={handleClose}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="facility-modal-title"
        aria-describedby="facility-modal-desc"
        onSubmit={submit}
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-[620px] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xl"
      >
        <div className="shrink-0 border-b border-dashboard-line px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="facility-modal-title" className="font-display text-[18px] font-bold leading-[27px] text-ink">
                {isEdit ? 'Edit Fasilitas' : 'Tambah Fasilitas'}
              </h2>
              <p id="facility-modal-desc" className="mt-[2px] text-[11px] leading-[16.5px] text-dashboard-muted">
                {isEdit ? 'Perbarui nama dan ikon fasilitas.' : 'Lengkapi nama dan ikon fasilitas.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              disabled={saving}
              aria-label="Tutup"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-dashboard-muted transition hover:bg-dashboard-soft hover:text-dashboard-ink focus:outline-none focus:ring-2 focus:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <label htmlFor="facility-name" className="grid gap-1">
            <span className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">
              Nama Fasilitas <span aria-hidden="true" className="text-danger">*</span>
            </span>
            <input
              ref={nameRef}
              id="facility-name"
              type="text"
              placeholder="Contoh: AC"
              value={values.name}
              maxLength={50}
              autoComplete="off"
              aria-required="true"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'facility-name-error' : undefined}
              onChange={(event) => update('name', event.target.value)}
              className={inputClass}
            />
            {errors.name && (
              <span id="facility-name-error" className="text-[11px] leading-[16.5px] text-danger">
                {errors.name}
              </span>
            )}
          </label>

          <div className="mt-4 grid gap-2">
            <span id="facility-icon-label" className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">
              Pilih Ikon
            </span>
            <div
              role="radiogroup"
              aria-labelledby="facility-icon-label"
              aria-describedby={errors.icon ? 'facility-icon-error' : undefined}
              className="grid grid-cols-4 gap-2 sm:grid-cols-8"
            >
              {FACILITY_ICONS.map(({ key, label, Icon }, index) => {
                const selected = values.icon === key
                return (
                  <button
                    key={key}
                    ref={(node) => {
                      iconRefs.current[index] = node
                    }}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={label}
                    title={label}
                    tabIndex={index === focusableIndex ? 0 : -1}
                    onClick={() => selectIcon(key)}
                    onKeyDown={(event) => handleIconKeyDown(event, index)}
                    className={`relative grid h-12 place-items-center rounded-md border transition ${
                      selected
                        ? 'border-brand bg-brand-soft text-brand ring-2 ring-brand'
                        : 'border-slate-200 text-dashboard-muted hover:bg-dashboard-soft'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {selected && (
                      <span
                        aria-hidden="true"
                        className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-md bg-brand text-white"
                      >
                        <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <path d="m5 13 4 4L19 7" />
                        </svg>
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
            {errors.icon && (
              <span id="facility-icon-error" className="text-[11px] leading-[16.5px] text-danger">
                {errors.icon}
              </span>
            )}
          </div>
        </div>

        <div className="shrink-0 flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={handleClose}
            disabled={saving}
            className="h-10 rounded-md bg-surface-field px-[18px] text-[12px] font-bold leading-[18px] text-ink transition hover:bg-brand-soft focus:outline-none focus:ring-2 focus:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saveDisabled}
            className="h-10 rounded-md bg-brand px-[18px] text-[12px] font-bold leading-[18px] text-white transition hover:bg-brand-hover focus:outline-none focus:ring-2 focus:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>
    </div>
  )
}
