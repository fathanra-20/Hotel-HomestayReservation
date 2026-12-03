function parseYmd(value) {
  if (!value) return null
  const match = String(value).slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (!year || !month || !day) return null

  const date = new Date(Date.UTC(year, month - 1, day))
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null
  }

  return {
    year,
    month,
    day,
    dd: String(day).padStart(2, '0'),
    mm: String(month).padStart(2, '0'),
    yyyy: String(year),
  }
}

function toYmd(date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`
}

export function formatDateNumeric(value) {
  const parsed = parseYmd(value)
  if (!parsed) return '-'
  return `${parsed.dd}/${parsed.mm}/${parsed.yyyy}`
}

export function addDays(value, offsetDays = 0) {
  const parsed = parseYmd(value)
  if (!parsed) return ''
  const date = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day))
  date.setUTCDate(date.getUTCDate() + Number(offsetDays || 0))
  return toYmd(date)
}

export function daysBetween(from, to) {
  const start = parseYmd(from)
  const end = parseYmd(to)
  if (!start || !end) return 0
  const startMs = Date.UTC(start.year, start.month - 1, start.day)
  const endMs = Date.UTC(end.year, end.month - 1, end.day)
  return Math.round((endMs - startMs) / 86400000)
}

export function todayYmd() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function formatDayLabel(value) {
  const parsed = parseYmd(value)
  if (!parsed) return '-'
  const date = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day))
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(date).replace(/\./g, '')
}

export function formatMonthYear(value) {
  const parsed = parseYmd(value)
  if (!parsed) return ''
  const date = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day))
  return new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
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
