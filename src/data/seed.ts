import { isoDate } from '../lib/format'
import { mulberry32, range, type Rng } from '../lib/rng'
import { generateOrder } from '../engine/simulation'
import {
  CATEGORIES,
  CHANNEL_WEIGHTS,
  EXPENSE_PROFILE,
  PRODUCTS,
  PRODUCT_BY_ID,
  REGION_WEIGHTS,
} from './catalog'
import type {
  Category,
  Channel,
  DayStat,
  ExpenseCategory,
  InventoryRow,
  Order,
  Region,
  Totals,
} from '../types'

export interface Seed {
  days: DayStat[]
  inventory: InventoryRow[]
  totals: Totals
  orders: Order[]
}

const HISTORY_DAYS = 90
const BASE_DAILY_REVENUE = 5200
const AVG_ORDER_VALUE = 96

/** Fri/Sat peak, Sunday dip — retail-flavoured weekly seasonality. */
const WEEKDAY_FACTOR = [0.78, 0.94, 0.97, 1.0, 1.06, 1.22, 1.18] // Sun..Sat

function dayRevenue(rng: Rng, dayIndex: number, weekday: number): number {
  const growth = 1 + (dayIndex / HISTORY_DAYS) * 0.35 // the business is growing
  const noise = range(rng, 0.86, 1.16)
  return Math.round(BASE_DAILY_REVENUE * growth * WEEKDAY_FACTOR[weekday] * noise)
}

/**
 * Builds 90 days of plausible history plus the live "today" entry.
 * Deterministic for a given (seed, now) pair so tests and demos reproduce.
 */
export function buildSeed(seedValue = 73214, now = Date.now()): Seed {
  const rng = mulberry32(seedValue)
  const days: DayStat[] = []
  const dayMs = 86_400_000

  for (let i = 0; i < HISTORY_DAYS; i++) {
    const ts = now - (HISTORY_DAYS - i) * dayMs
    const date = new Date(ts)
    const revenue = dayRevenue(rng, i, date.getDay())
    days.push({
      date: isoDate(ts),
      revenue,
      orders: Math.max(8, Math.round(revenue / (AVG_ORDER_VALUE * range(rng, 0.85, 1.15)))),
      expenses: Math.round(revenue * range(rng, 0.55, 0.7)),
    })
  }

  // Today starts partially through the day and keeps growing live.
  const nowDate = new Date(now)
  const dayFraction = Math.min(0.92, Math.max(0.12, (nowDate.getHours() + 1) / 24))
  const typicalToday = dayRevenue(rng, HISTORY_DAYS, nowDate.getDay())
  const todayRevenue = Math.round(typicalToday * dayFraction)
  days.push({
    date: isoDate(now),
    revenue: todayRevenue,
    orders: Math.max(4, Math.round(todayRevenue / AVG_ORDER_VALUE)),
    expenses: Math.round(todayRevenue * 0.58),
  })

  // --- Inventory: healthy on most SKUs, a couple intentionally tight so the
  // low-stock story (alerts, copilot answers, restock events) is visible.
  const inventory: InventoryRow[] = PRODUCTS.map((p) => {
    const reorderPoint = p.category === 'Gear' ? 40 : 120
    return {
      productId: p.id,
      onHand: Math.round(reorderPoint * range(rng, 1.4, 3.6)),
      reorderPoint,
      incoming: 0,
    }
  })
  const tighten = (id: string, units: number, incoming = 0) => {
    const row = inventory.find((r) => r.productId === id)!
    row.onHand = units
    row.incoming = incoming
  }
  tighten('decaf', 64) // below its 120 reorder point
  tighten('dripbags', 96, 400) // below reorder point, resupply on the way
  tighten('geisha', 131) // barely above — one wholesale order away from the list

  // --- 30-day aggregates, distributed by catalog weights with mild noise.
  const last30 = days.slice(-31, -1)
  const rev30 = last30.reduce((s, d) => s + d.revenue, 0)
  const exp30 = last30.reduce((s, d) => s + d.expenses, 0)

  const distribute = <K extends string>(
    total: number,
    weights: ReadonlyArray<readonly [K, number]>,
  ): Record<K, number> => {
    const noisy = weights.map(([k, w]) => [k, w * range(rng, 0.82, 1.2)] as const)
    const sum = noisy.reduce((s, [, w]) => s + w, 0)
    return Object.fromEntries(
      noisy.map(([k, w]) => [k, Math.round((total * w) / sum)]),
    ) as Record<K, number>
  }

  const revenueByRegion = distribute<Region>(rev30, REGION_WEIGHTS)
  const revenueByChannel = distribute<Channel>(rev30, CHANNEL_WEIGHTS)

  const categoryWeights: ReadonlyArray<readonly [Category, number]> = CATEGORIES.map(
    (c) => [c, c === 'Whole Bean' ? 42 : c === 'Ground' ? 26 : c === 'Drip & Cold Brew' ? 19 : 13],
  )
  const revenueByCategory = distribute<Category>(rev30, categoryWeights)

  const unitsByProduct = Object.fromEntries(
    PRODUCTS.map((p) => {
      const share = revenueByCategory[p.category] / PRODUCTS.filter((x) => x.category === p.category).length
      return [p.id, Math.max(20, Math.round((share / p.price) * range(rng, 0.7, 1.3)))]
    }),
  )

  const expensesByCategory = distribute<ExpenseCategory>(
    exp30,
    EXPENSE_PROFILE.map(([cat, w]) => [cat, w] as const),
  )

  // --- A short tail of recent orders so tables aren't empty on first paint.
  const orders: Order[] = []
  for (let i = 0; i < 14; i++) {
    const ts = now - Math.round(range(rng, 2, 110)) * 60_000
    orders.push(generateOrder(rng, ts))
  }
  orders.sort((a, b) => b.ts - a.ts)

  // Cash: a believable balance derived from trailing net flow.
  const cash = Math.round(118_000 + (rev30 - exp30) * 0.6)

  return {
    days,
    inventory,
    totals: {
      revenueByRegion,
      revenueByChannel,
      revenueByCategory,
      unitsByProduct,
      expensesByCategory,
      cash,
    },
    orders,
  }
}

export { PRODUCT_BY_ID }
