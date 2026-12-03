import { useEffect, useRef, useState } from 'react'

export default function FilterSelect({
  id,
  value,
  options,
  onChange,
  ariaLabel,
  className = '',
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const selected = options.find((option) => option.value === value) ?? options[0]

  useEffect(() => {
    function handlePointerDown(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    function handleEscape(event) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  function choose(option) {
    onChange(option.value)
    setOpen(false)
  }

  return (
    <div ref={rootRef} className={`relative min-w-0 ${className}`}>
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="h-10 w-full cursor-pointer rounded-full border border-dashboard-line bg-surface-field px-3 pr-10 text-center text-sm font-medium text-slate-900 shadow-sm transition hover:border-brand/40 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-brand/40"
      >
        <span className="block truncate">{selected?.label ?? 'Semua'}</span>
      </button>
      <span className={`pointer-events-none absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full bg-slate-100 text-slate-500 transition ${open ? 'rotate-180' : ''}`}>
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </span>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 z-50 mt-2 max-h-64 w-full min-w-[150px] overflow-y-auto rounded-[14px] border border-dashboard-line bg-white p-1.5 shadow-[0_12px_32px_rgba(20,27,43,0.16)]"
        >
          {options.map((option) => {
            const selectedOption = option.value === value
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={selectedOption}
                onClick={() => choose(option)}
                className={`flex h-10 w-full items-center justify-between rounded-[10px] px-3 text-sm transition ${
                  selectedOption
                    ? 'bg-dashboard-soft font-semibold text-brand'
                    : 'font-medium text-dashboard-ink hover:bg-slate-50'
                }`}
              >
                <span className="truncate">{option.label}</span>
                {selectedOption && (
                  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m5 12 4 4L19 7" />
                  </svg>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
