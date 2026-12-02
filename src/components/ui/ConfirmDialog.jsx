export default function ConfirmDialog({ open, title, message, confirmLabel = 'Hapus', cancelLabel = 'Batal', tone = 'danger', onConfirm, onCancel }) {
  if (!open) return null

  const confirmClass = tone === 'primary'
    ? 'bg-brand text-white hover:bg-brand-hover'
    : 'bg-[#B91C1C] text-white hover:bg-[#991B1B]'

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-dashboard-ink/40 px-4">
      <div className="w-full max-w-[420px] rounded-[24px] border border-dashboard-line bg-white p-6 shadow-lg">
        <h2 className="text-[18px] font-bold leading-[27px] text-dashboard-ink">{title}</h2>
        <p className="mt-[8px] text-[13px] leading-[19.5px] text-dashboard-muted">{message}</p>
        <div className="mt-[24px] flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="h-10 rounded-full bg-dashboard-soft px-[18px] text-[12px] font-bold leading-[18px] text-dashboard-deep transition hover:bg-dashboard-line"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`h-10 rounded-full px-[18px] text-[12px] font-bold leading-[18px] transition ${confirmClass}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
