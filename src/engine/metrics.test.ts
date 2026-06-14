import { describe, expect, it } from 'vitest'
import {
  grossMarginPct,
  lowStock,
  profit30,
  revenueByRegion,
  revenueMTD,
  revenueToday,
  topProducts,
} from './metrics'
import type { BusinessState } from './reducer'

const state = (): BusinessState => ({
  days: [
    { date: '2026-06-10', revenue: 1000, orders: 10, expenses: 600 },
    { date: '2026-06-11', revenue: 800, orders: 8, expenses: 500 },
    { date: '2026-06-12', revenue: 500, orders: 5, expenses: 300 },
  ],
  inventory: [
    { productId: 'huila', onHand: 100, reorderPoint: 120, incoming: 0 }, // low
    { productId: 'mug', onHand: 300, reorderPoint: 40, incoming: 0 }, // ok
  ],
  totals: {
    revenueByRegion: { Colombia: 500, Mexico: 300, 'United States': 200, Brazil: 0, Chile: 0, Peru: 0 },
    revenueByChannel: { Online: 600, Wholesale: 300, Retail: 100 },
    revenueByCategory: { 'Whole Bean': 600, Ground: 200, 'Drip & Cold Brew': 100, Gear: 100 },
    unitsByProduct: { huila: 5, mug: 10 },
    expensesByCategory: { 'Green Coffee': 400, Payroll: 300, Logistics: 200, Marketing: 100, 'Rent & Utilities': 0 },
    cash: 50_000,
  },
  orders: [],
  events: [],
})

describe('time-based revenue', () => {
  it('reads the latest day as "today"', () => {
    expect(revenueToday(state())).toBe(500)
  })
  it('sums revenue for the current calendar month', () => {
    expect(revenueMTD(state())).toBe(2300)
  })
})

describe('grossMarginPct', () => {
  it('derives a sane blended margin from the unit mix', () => {
    const m = grossMarginPct(state().totals)
    expect(m).toBeGreaterThan(55)
    expect(m).toBeLessThan(70)
  })
  it('is exactly the single-product margin when only one SKU sold', () => {
    const s = state()
    s.totals.unitsByProduct = { huila: 5 } // (18.5 - 7.4) / 18.5 = 60%
    expect(grossMarginPct(s.totals)).toBeCloseTo(60, 5)
  })
})

describe('lowStock', () => {
  it('returns only SKUs at or below the reorder point', () => {
    const low = lowStock(state().inventory)
    expect(low).toHaveLength(1)
    expect(low[0].product.id).toBe('huila')
    expect(low[0].coverage).toBeCloseTo(100 / 120, 5)
  })
})

describe('topProducts', () => {
  it('ranks by derived revenue, highest first', () => {
    const top = topProducts(state().totals)
    expect(top[0].product.id).toBe('mug') // 10 * 22 = 220 > 5 * 18.5
    expect(top[0].revenue).toBeCloseTo(220, 5)
  })
})

describe('revenueByRegion', () => {
  it('sorts descending and shares sum to ~1', () => {
    const rows = revenueByRegion(state().totals)
    expect(rows[0].key).toBe('Colombia')
    const totalShare = rows.reduce((s, r) => s + r.share, 0)
    expect(totalShare).toBeCloseTo(1, 5)
  })
})

describe('profit30', () => {
  it('is revenue minus expenses over the window', () => {
    // revenue 1000, expenses 1000 → net 0
    expect(profit30(state())).toBe(0)
  })
})
