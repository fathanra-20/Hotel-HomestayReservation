import { useEffect, useState } from 'react'

export default function FasilitasTipeKamarModal({ open, facility, tipeKamarOptions = [], onClose, onSubmit }) {
  const [selectedIds, setSelectedIds] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      const fromRelation = Array.isArray(facility?.room_types)
        ? facility.room_types.map((item) => item.id)
        : tipeKamarOptions
            .filter((item) => item.fasilitas.includes(facility?.name))
            .map((item) => item.id)
      setSelectedIds(fromRelation)
      setSaving(false)
    }
  }, [open, facility, tipeKamarOptions])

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

  if (!open || !facility) return null

  function handleClose() {
    if (saving) return
    onClose()
  }

  function toggle(id) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    )
  }

  async function submit(event) {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    try {
      await onSubmit(selectedIds)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-dashboard-ink/40 px-4 py-6"
      onClick={handleClose}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="facility-usage-title"
        aria-describedby="facility-usage-desc"
        onSubmit={submit}
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xl"
      >
        <div className="shrink-0 border-b border-dashboard-line px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="facility-usage-title" className="font-display text-[18px] font-bold leading-[27px] text-ink">
                Atur Tipe Kamar
              </h2>
              <p id="facility-usage-desc" className="mt-[2px] text-[11px] leading-[16.5px] text-dashboard-muted">
                Pilih tipe kamar yang memakai {facility.name}.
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
          {tipeKamarOptions.length === 0 ? (
            <p className="py-6 text-center text-sm text-dashboard-muted">Belum ada tipe kamar.</p>
          ) : (
            <fieldset className="grid gap-2">
              <legend className="mb-1 text-[12px] font-semibold leading-[18px] text-dashboard-muted">
                Tipe Kamar
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {tipeKamarOptions.map((item) => {
                  const checked = selectedIds.includes(item.id)
                  return (
                    <label
                      key={item.id}
                      className={`flex items-center justify-between gap-2 rounded-md border px-[10px] py-[8px] text-[12px] leading-[18px] transition ${
                        checked
                          ? 'border-brand bg-brand-soft text-ink'
                          : 'border-line text-dashboard-ink hover:bg-dashboard-soft'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggle(item.id)}
                          className="h-4 w-4 rounded border-line text-brand focus:ring-brand/40"
                        />
                        {item.tipeKamar}
                      </span>
                      <span className="text-[11px] text-dashboard-muted">{item.jumlahKamar} kamar</span>
                    </label>
                  )
                })}
              </div>
            </fieldset>
          )}
        </div>

        <div className="shrink-0 flex justify-end gap-3 border-t border-line px-6 py-4">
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
            disabled={saving}
            className="h-10 rounded-md bg-brand px-[18px] text-[12px] font-bold leading-[18px] text-white transition hover:bg-brand-hover focus:outline-none focus:ring-2 focus:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>
    </div>
  )
}
