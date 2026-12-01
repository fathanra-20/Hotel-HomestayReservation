export default function ArrowLinkButton({ children, tone = 'solid', className = '' }) {
  const solid = tone === 'solid'

  // TODO: ganti href="#" dengan route tujuan setelah halaman terkait tersedia.
  return (
    <a
      href="#"
      onClick={(event) => event.preventDefault()}
      className={`inline-flex shrink-0 items-center rounded-full transition focus:outline-none focus:ring-2 focus:ring-brand/30 ${
        solid
          ? 'h-10 w-fit justify-center bg-brand px-[18px] text-[12px] font-bold leading-[18px] text-white hover:bg-brand-hover'
          : 'justify-center bg-dashboard-soft text-[12px] font-bold leading-[18px] text-dashboard-deep hover:bg-dashboard-line'
      } ${className}`}
    >
      <span className="whitespace-nowrap">{children}</span>
    </a>
  )
}
