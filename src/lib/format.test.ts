import { describe, expect, it } from 'vitest'
import { fmtCompactUSD, fmtNum, fmtPct, fmtUSD, isoDate, timeAgo } from './format'

describe('currency & number formatting', () => {
  it('formats whole-dollar USD', () => {
    expect(fmtUSD(12480)).toBe('$12,480')
  })
  it('formats compact USD for KPIs', () => {
    expect(fmtCompactUSD(84200)).toBe('$84.2K')
  })
  it('groups thousands', () => {
    expect(fmtNum(1234567)).toBe('1,234,567')
  })
})

describe('fmtPct', () => {
  it('prefixes a sign and keeps one decimal', () => {
    expect(fmtPct(12.34)).toBe('+12.3%')
    expect(fmtPct(-4)).toBe('-4.0%')
  })
})

describe('timeAgo', () => {
  const now = 1_000_000_000_000
  it('reads "just now" within 5 seconds', () => {
    expect(timeAgo(now - 2000, now)).toBe('just now')
  })
  it('reads seconds, minutes and hours', () => {
    expect(timeAgo(now - 30_000, now)).toBe('30s ago')
    expect(timeAgo(now - 5 * 60_000, now)).toBe('5m ago')
    expect(timeAgo(now - 3 * 3_600_000, now)).toBe('3h ago')
  })
})

describe('isoDate', () => {
  it('formats a local yyyy-mm-dd without UTC drift', () => {
    const ts = new Date(2026, 5, 9, 23, 30).getTime() // Jun 9 2026, local
    expect(isoDate(ts)).toBe('2026-06-09')
  })
})
