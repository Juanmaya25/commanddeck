import { PRODUCT_BY_ID } from '../data/catalog'
import type { BusinessEvent, DayStat, InventoryRow, Order, Totals } from '../types'

/**
 * The live, foldable slice of the business. The store starts from the seed
 * snapshot and folds each {@link BusinessEvent} into it — exactly the way a
 * real backend would replay a websocket feed into a read model.
 */
export interface BusinessState {
  days: DayStat[]
  inventory: InventoryRow[]
  totals: Totals
  orders: Order[]
  events: BusinessEvent[]
}

export const MAX_EVENTS = 60
export const MAX_ORDERS = 40

const cloneTotals = (t: Totals): Totals => ({
  revenueByRegion: { ...t.revenueByRegion },
  revenueByChannel: { ...t.revenueByChannel },
  revenueByCategory: { ...t.revenueByCategory },
  unitsByProduct: { ...t.unitsByProduct },
  expensesByCategory: { ...t.expensesByCategory },
  cash: t.cash,
})

const round2 = (v: number) => Math.round(v * 100) / 100

/** Replace the last day (today) with an updated copy. */
function patchToday(days: DayStat[], patch: (d: DayStat) => DayStat): DayStat[] {
  if (days.length === 0) return days
  const next = days.slice()
  next[next.length - 1] = patch(next[next.length - 1])
  return next
}

/**
 * Pure reducer: returns a new {@link BusinessState} with `event` applied.
 * Never mutates its input, so it is trivial to unit-test and safe inside
 * React state.
 */
export function foldEvent(state: BusinessState, event: BusinessEvent): BusinessState {
  const totals = cloneTotals(state.totals)
  const events = [event, ...state.events].slice(0, MAX_EVENTS)

  if (event.type === 'sale') {
    const { order } = event
    totals.revenueByRegion[order.region] = round2(totals.revenueByRegion[order.region] + order.total)
    totals.revenueByChannel[order.channel] = round2(totals.revenueByChannel[order.channel] + order.total)
    totals.cash = round2(totals.cash + order.total)

    let inventory = state.inventory
    for (const line of order.lines) {
      const product = PRODUCT_BY_ID[line.productId]
      const lineRevenue = line.qty * line.unitPrice
      totals.revenueByCategory[product.category] = round2(
        totals.revenueByCategory[product.category] + lineRevenue,
      )
      totals.unitsByProduct[line.productId] = (totals.unitsByProduct[line.productId] ?? 0) + line.qty
      inventory = inventory.map((row) =>
        row.productId === line.productId
          ? { ...row, onHand: Math.max(0, row.onHand - line.qty) }
          : row,
      )
    }

    return {
      ...state,
      totals,
      inventory,
      events,
      days: patchToday(state.days, (d) => ({
        ...d,
        revenue: d.revenue + order.total,
        orders: d.orders + 1,
      })),
      orders: [order, ...state.orders].slice(0, MAX_ORDERS),
    }
  }

  if (event.type === 'expense') {
    totals.expensesByCategory[event.category] = round2(
      totals.expensesByCategory[event.category] + event.amount,
    )
    totals.cash = round2(totals.cash - event.amount)
    return {
      ...state,
      totals,
      events,
      days: patchToday(state.days, (d) => ({ ...d, expenses: d.expenses + event.amount })),
    }
  }

  // restock — a supplier delivery lands in on-hand stock.
  return {
    ...state,
    totals,
    events,
    inventory: state.inventory.map((row) =>
      row.productId === event.productId
        ? { ...row, onHand: row.onHand + event.qty, incoming: Math.max(0, row.incoming - event.qty) }
        : row,
    ),
  }
}
