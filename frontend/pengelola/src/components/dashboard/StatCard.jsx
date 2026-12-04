import { Link } from 'react-router-dom'

export default function StatCard({
  label,
  value,
  hint,
  hintTone = 'muted',
  valueClassName = '',
  to,
}) {
  const hintColor = hintTone === 'warning' ? 'text-status-pending-text' : 'text-dashboard-muted'
  const className = 'flex h-[144px] w-full min-w-0 flex-col items-center overflow-hidden rounded-2xl border border-line bg-surface px-[19px] text-center'

  const content = (
    <>
      <p className="mt-[15px] max-w-full font-display text-[12px] font-semibold leading-[18px] text-dashboard-muted">
        {label}
      </p>
      <p className={`mt-[12px] font-bold text-dashboard-ink ${valueClassName || 'text-[30px] leading-[45px]'}`}>
        {value}
      </p>
      <p className={`mt-[13px] max-w-full text-[11px] font-normal leading-[17px] ${hintColor}`}>
        {hint}
      </p>
    </>
  )

  if (to) {
    return (
      <Link to={to} className={`${className} transition hover:border-accent focus:outline-none focus:ring-2 focus:ring-brand/40`}>
        {content}
      </Link>
    )
  }

  return <div className={className}>{content}</div>
}
