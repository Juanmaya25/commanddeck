import { PRODUCT_BY_ID } from '../data/catalog'
import type { DayStat, InventoryRow, Product, Totals } from '../types'
import type { BusinessState } from './reducer'

export interface Breakdown<K extends string = string> {
  key: K
  value: number
  share: number
}

export interface LowStockRow {
  product: Product
  onHand: number
  reorderPoint: number
  incoming: number
  /** onHand / reorderPoint — below 1 means past the reorder point. */
  coverage: number
}

export interface RankedProduct {
  product: Product
  units: number
  revenue: number
}

const sumValues = (record: Record<string, number>): number =>
  Object.values(record).reduce((s, v) => s + v, 0)

export const today = (days: DayStat[]): DayStat => days[days.length - 1]

export const revenueToday = (s: BusinessState): number => today(s.days).revenue
export const ordersToday = (s: BusinessState): number => today(s.days).orders
export const expensesToday = (s: BusinessState): number => today(s.days).expenses

/** Revenue accumulated for the calendar month of the most recent day. */
export function revenueMTD(s: BusinessState): number {
  const month = today(s.days).date.slice(0, 7)
  return s.days.filter((d) => d.date.startsWith(month)).reduce((sum, d) => sum + d.revenue, 0)
}

/** Last `n` days of revenue, oldest first — ready for a trend chart. */
export const revenueTrend = (s: BusinessState, n = 30): DayStat[] => s.days.slice(-n)

export const revenue30 = (s: BusinessState): number => sumValues(s.totals.revenueByRegion)
export const expenses30 = (s: BusinessState): number => sumValues(s.totals.expensesByCategory)
export const profit30 = (s: BusinessState): number => revenue30(s) - expenses30(s)

/**
 * Blended gross margin from the product mix: (price − cost) weighted by the
 * units sold over the trailing window. Independent of operating expenses.
 */
export function grossMarginPct(totals: Totals): number {
  let revenue = 0
  let cogs = 0
  for (const [id, units] of Object.entries(totals.unitsByProduct)) {
    const p = PRODUCT_BY_ID[id]
    if (!p) continue
    revenue += units * p.price
    cogs += units * p.cost
  }
  return revenue === 0 ? 0 : ((revenue - cogs) / revenue) * 100
}

export const cash = (s: BusinessState): number => s.totals.cash

function toBreakdown<K extends string>(record: Record<K, number>): Breakdown<K>[] {
  const total = sumValues(record) || 1
  return (Object.entries(record) as [K, number][])
    .map(([key, value]) => ({ key, value, share: value / total }))
    .sort((a, b) => b.value - a.value)
}

// These accept the stable `Totals` slice (not the whole state) so callers can
// memoize on it — passing them straight to a zustand selector would return a
// fresh array each render and trigger an infinite re-render loop.
export const revenueByRegion = (totals: Totals) => toBreakdown(totals.revenueByRegion)
export const revenueByChannel = (totals: Totals) => toBreakdown(totals.revenueByChannel)
export const revenueByCategory = (totals: Totals) => toBreakdown(totals.revenueByCategory)
export const expensesByCategory = (totals: Totals) => toBreakdown(totals.expensesByCategory)

/** Rows at or below their reorder point, worst coverage first. */
export function lowStock(inventory: InventoryRow[]): LowStockRow[] {
  return inventory
    .filter((r) => r.onHand <= r.reorderPoint)
    .map((r) => ({
      product: PRODUCT_BY_ID[r.productId],
      onHand: r.onHand,
      reorderPoint: r.reorderPoint,
      incoming: r.incoming,
      coverage: r.onHand / r.reorderPoint,
    }))
    .sort((a, b) => a.coverage - b.coverage)
}

/** Top products by units sold over the window, with derived revenue. */
export function topProducts(totals: Totals, limit = 5): RankedProduct[] {
  return Object.entries(totals.unitsByProduct)
    .map(([id, units]) => {
      const product = PRODUCT_BY_ID[id]
      return { product, units, revenue: units * product.price }
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit)
}
