export default function StatCard({
  label,
  value,
  hint,
  hintTone = 'muted',
  valueClassName = '',
}) {
  const hintColor = hintTone === 'warning' ? 'text-[#B45309]' : 'text-dashboard-muted'

  return (
    <div className="flex h-[144px] w-full min-w-0 flex-col items-center overflow-hidden rounded-[22px] border border-dashboard-line bg-white px-[19px] text-center">
      <p className="mt-[15px] max-w-full text-[12px] font-semibold leading-[18px] text-dashboard-muted">
        {label}
      </p>
      <p className={`mt-[12px] font-bold text-dashboard-ink ${valueClassName || 'text-[30px] leading-[45px]'}`}>
        {value}
      </p>
      <p className={`mt-[13px] max-w-full text-[11px] font-normal leading-[17px] ${hintColor}`}>
        {hint}
      </p>
    </div>
  )
}
