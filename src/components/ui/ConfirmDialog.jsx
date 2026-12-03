export default function ConfirmDialog({ open, title, message, confirmLabel = 'Hapus', cancelLabel = 'Batal', tone = 'danger', onConfirm, onCancel }) {
  if (!open) return null

  const confirmClass = tone === 'primary'
    ? 'bg-brand text-white hover:bg-brand-hover'
    : 'bg-danger text-white hover:brightness-95'

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-dashboard-ink/40 px-4">
      <div className="w-full max-w-[420px] rounded-2xl border border-line bg-surface p-6 shadow-lg">
        <h2 className="font-display text-[18px] font-bold leading-[27px] text-ink">{title}</h2>
        <p className="mt-[8px] text-[13px] leading-[19.5px] text-dashboard-muted">{message}</p>
        <div className="mt-[24px] flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="h-10 rounded-md bg-surface-field px-[18px] text-[12px] font-bold leading-[18px] text-ink transition hover:bg-brand-soft focus:outline-none focus:ring-2 focus:ring-brand/40"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`h-10 rounded-md px-[18px] text-[12px] font-bold leading-[18px] transition focus:outline-none focus:ring-2 focus:ring-brand/40 ${confirmClass}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
