function parseYmd(value) {
  if (!value) return null
  const [year, month, day] = String(value).slice(0, 10).split('-')
  const yyyy = Number(year)
  const mm = Number(month)
  const dd = Number(day)
  if (!yyyy || !mm || !dd) return null
  return {
    dd: String(dd).padStart(2, '0'),
    mm: String(mm).padStart(2, '0'),
    yyyy: String(yyyy),
  }
}

export function formatDateNumeric(value) {
  const parsed = parseYmd(value)
  if (!parsed) return '-'
  return `${parsed.dd}/${parsed.mm}/${parsed.yyyy}`
}

function parseDateTime(value) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date).reduce((result, part) => {
    if (part.type !== 'literal') result[part.type] = part.value
    return result
  }, {})

  return {
    dd: parts.day,
    mm: parts.month,
    yyyy: parts.year,
    HH: parts.hour,
    minutes: parts.minute,
  }
}

export function formatDateTimeNumeric(value) {
  const parsed = parseDateTime(value)
  if (!parsed) return '-'
  return `${parsed.dd}/${parsed.mm}/${parsed.yyyy} ${parsed.HH}:${parsed.minutes}`
}

export function formatDateRange(checkIn, checkOut) {
  const from = parseYmd(checkIn)
  const to = parseYmd(checkOut)
  if (!from || !to) {
    return `${formatDateNumeric(checkIn)} – ${formatDateNumeric(checkOut)}`
  }
  if (from.yyyy === to.yyyy) {
    return `${from.dd}/${from.mm} – ${to.dd}/${to.mm}/${to.yyyy}`
  }
  return `${from.dd}/${from.mm}/${from.yyyy} – ${to.dd}/${to.mm}/${to.yyyy}`
}
