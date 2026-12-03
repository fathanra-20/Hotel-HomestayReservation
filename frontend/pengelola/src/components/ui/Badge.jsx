export default function Badge({ children, className = '' }) {
  return (
    <span className={`inline-flex h-7 items-center rounded-full px-[11px] text-[10px] font-semibold leading-[15px] ${className}`}>
      {children}
    </span>
  )
}
