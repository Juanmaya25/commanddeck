import { describe, expect, it } from 'vitest'
import { foldEvent, MAX_EVENTS, type BusinessState } from './reducer'
import type { BusinessEvent, Order } from '../types'

const baseState = (): BusinessState => ({
  days: [
    { date: '2026-06-11', revenue: 1000, orders: 10, expenses: 600 },
    { date: '2026-06-12', revenue: 500, orders: 5, expenses: 300 },
  ],
  inventory: [{ productId: 'huila', onHand: 100, reorderPoint: 120, incoming: 0 }],
  totals: {
    revenueByRegion: { Colombia: 100, Mexico: 0, 'United States': 0, Brazil: 0, Chile: 0, Peru: 0 },
    revenueByChannel: { Online: 100, Wholesale: 0, Retail: 0 },
    revenueByCategory: { 'Whole Bean': 100, Ground: 0, 'Drip & Cold Brew': 0, Gear: 0 },
    unitsByProduct: { huila: 5 },
    expensesByCategory: { 'Green Coffee': 200, Payroll: 0, Logistics: 0, Marketing: 0, 'Rent & Utilities': 0 },
    cash: 50_000,
  },
  orders: [],
  events: [],
})

const sale = (): BusinessEvent => {
  const order: Order = {
    id: 'ord-1',
    ts: 1_000,
    region: 'Colombia',
    channel: 'Online',
    customer: 'Mariana López',
    lines: [{ productId: 'huila', qty: 2, unitPrice: 18.5 }],
    total: 37,
  }
  return { type: 'sale', id: order.id, ts: order.ts, order }
}

describe('foldEvent — sale', () => {
  it('updates revenue, orders, totals, inventory and cash', () => {
    const next = foldEvent(baseState(), sale())
    const today = next.days[next.days.length - 1]
    expect(today.revenue).toBe(537)
    expect(today.orders).toBe(6)
    expect(next.totals.revenueByRegion.Colombia).toBe(137)
    expect(next.totals.revenueByChannel.Online).toBe(137)
    expect(next.totals.revenueByCategory['Whole Bean']).toBe(137)
    expect(next.totals.unitsByProduct.huila).toBe(7)
    expect(next.inventory[0].onHand).toBe(98)
    expect(next.totals.cash).toBe(50_037)
    expect(next.orders).toHaveLength(1)
    expect(next.events).toHaveLength(1)
  })

  it('never mutates the previous state', () => {
    const prev = baseState()
    const snapshot = JSON.stringify(prev)
    foldEvent(prev, sale())
    expect(JSON.stringify(prev)).toBe(snapshot)
  })

  it('clamps inventory at zero rather than going negative', () => {
    const state = baseState()
    state.inventory[0].onHand = 1
    const next = foldEvent(state, sale()) // sells 2
    expect(next.inventory[0].onHand).toBe(0)
  })
})

describe('foldEvent — expense', () => {
  it("adds to today's expenses and category, and reduces cash", () => {
    const next = foldEvent(baseState(), {
      type: 'expense',
      id: 'exp-1',
      ts: 1,
      category: 'Marketing',
      amount: 250,
      note: 'Paid social',
    })
    expect(next.days[next.days.length - 1].expenses).toBe(550)
    expect(next.totals.expensesByCategory.Marketing).toBe(250)
    expect(next.totals.cash).toBe(49_750)
  })
})

describe('foldEvent — restock', () => {
  it('increases on-hand stock for the SKU', () => {
    const next = foldEvent(baseState(), { type: 'restock', id: 'rst-1', ts: 1, productId: 'huila', qty: 50 })
    expect(next.inventory[0].onHand).toBe(150)
  })
})

describe('foldEvent — caps', () => {
  it('keeps at most MAX_EVENTS recent events, newest first', () => {
    let state = baseState()
    for (let i = 0; i < MAX_EVENTS + 10; i++) {
      state = foldEvent(state, { ...sale(), id: `ord-${i}` })
    }
    expect(state.events).toHaveLength(MAX_EVENTS)
    expect(state.events[0].id).toBe(`ord-${MAX_EVENTS + 9}`)
  })
})
