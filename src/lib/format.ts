const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const usdExact = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const compact = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

const num = new Intl.NumberFormat('en-US')

/** "$12,480" — whole dollars for dashboards. */
export const fmtUSD = (v: number) => usd.format(v)

/** "$1,284.50" — cents matter on order rows. */
export const fmtUSDExact = (v: number) => usdExact.format(v)

/** "$84.2K" — KPI-sized numbers. */
export const fmtCompactUSD = (v: number) => `$${compact.format(v)}`

export const fmtNum = (v: number) => num.format(v)

/** Signed percentage with one decimal: "+12.4%". */
export function fmtPct(v: number): string {
  const sign = v > 0 ? '+' : ''
  return `${sign}${v.toFixed(1)}%`
}

/** "just now", "42s ago", "3m ago", "2h ago". */
export function timeAgo(ts: number, now = Date.now()): string {
  const s = Math.max(0, Math.floor((now - ts) / 1000))
  if (s < 5) return 'just now'
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

/** "Jun 3" tick labels for charts. */
export function fmtDateShort(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

/** Local ISO date (yyyy-mm-dd) without UTC shifting. */
export function isoDate(ts: number): string {
  const d = new Date(ts)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}
