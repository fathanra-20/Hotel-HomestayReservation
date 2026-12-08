import { Link } from 'react-router-dom'

export default function ArrowLinkButton({ children, tone = 'solid', className = '', to }) {
  const solid = tone === 'solid'
  const classes = `inline-flex shrink-0 items-center rounded-md transition focus:outline-none focus:ring-2 focus:ring-brand/40 ${
    solid
      ? 'h-10 w-fit justify-center bg-brand px-[18px] text-[12px] font-bold leading-[18px] text-white hover:bg-brand-hover'
      : 'justify-center bg-surface-field text-[12px] font-bold leading-[18px] text-ink hover:bg-brand-soft'
  } ${className}`

  const content = <span className="whitespace-nowrap">{children}</span>

  if (to) {
    return (
      <Link to={to} className={classes}>
        {content}
      </Link>
    )
  }

  return (
    <a href="#" onClick={(event) => event.preventDefault()} className={classes}>
      {content}
    </a>
  )
}
