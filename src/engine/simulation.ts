import {
  CHANNEL_WEIGHTS,
  EXPENSE_PROFILE,
  ONLINE_CUSTOMERS,
  PRODUCTS,
  REGION_WEIGHTS,
  RETAIL_STORES,
  WHOLESALE_CUSTOMERS,
} from '../data/catalog'
import { int, pick, range, uid, weighted, type Rng } from '../lib/rng'
import type { BusinessEvent, Channel, InventoryRow, Order, OrderLine, Speed } from '../types'

/**
 * The simulation engine is a pure event source: it knows how to fabricate
 * plausible business events but holds no state of its own. The store owns the
 * state and folds events into it — same shape a real websocket feed would have.
 */

const round2 = (v: number) => Math.round(v * 100) / 100

function customerFor(rng: Rng, channel: Channel): string {
  if (channel === 'Wholesale') return pick(rng, WHOLESALE_CUSTOMERS)
  if (channel === 'Retail') return pick(rng, RETAIL_STORES)
  return pick(rng, ONLINE_CUSTOMERS)
}

export function generateOrder(rng: Rng, ts: number): Order {
  const channel = weighted(rng, CHANNEL_WEIGHTS)
  const region = weighted(rng, REGION_WEIGHTS)

  // Wholesale buys fewer SKUs in bulk; online/retail buy small baskets.
  const lineCount = channel === 'Wholesale' ? int(rng, 1, 3) : int(rng, 1, 3)
  const chosen = new Set<number>()
  while (chosen.size < lineCount) chosen.add(int(rng, 0, PRODUCTS.length - 1))

  const lines: OrderLine[] = [...chosen].map((idx) => {
    const product = PRODUCTS[idx]
    const qty = channel === 'Wholesale' ? int(rng, 8, 40) : int(rng, 1, 4)
    // Wholesale gets a volume discount off retail price.
    const unitPrice = round2(channel === 'Wholesale' ? product.price * 0.72 : product.price)
    return { productId: product.id, qty, unitPrice }
  })

  const total = round2(lines.reduce((sum, l) => sum + l.qty * l.unitPrice, 0))

  return {
    id: uid('ord'),
    ts,
    region,
    channel,
    customer: customerFor(rng, channel),
    lines,
    total,
  }
}

export function generateExpense(rng: Rng, ts: number): BusinessEvent {
  const [category, , min, max, notes] = weighted(
    rng,
    EXPENSE_PROFILE.map((p) => [p, p[1]] as const),
  )
  return {
    type: 'expense',
    id: uid('exp'),
    ts,
    category,
    amount: round2(range(rng, min, max)),
    note: pick(rng, notes),
  }
}

/** Restock the SKU with the worst coverage (onHand / reorderPoint). */
export function generateRestock(
  rng: Rng,
  ts: number,
  inventory: readonly InventoryRow[],
): BusinessEvent {
  const target = [...inventory].sort(
    (a, b) => a.onHand / a.reorderPoint - b.onHand / b.reorderPoint,
  )[0]
  return {
    type: 'restock',
    id: uid('rst'),
    ts,
    productId: target.productId,
    qty: int(rng, Math.round(target.reorderPoint * 1.5), target.reorderPoint * 3),
  }
}

/** Weighted event mix: mostly sales, some expenses, occasional restocks. */
export function generateEvent(
  rng: Rng,
  ts: number,
  inventory: readonly InventoryRow[],
): BusinessEvent {
  const roll = rng()
  if (roll < 0.74) {
    const order = generateOrder(rng, ts)
    return { type: 'sale', id: order.id, ts, order }
  }
  if (roll < 0.9) return generateExpense(rng, ts)
  return generateRestock(rng, ts, inventory)
}

export interface SimulationHandle {
  start(speed: Speed): void
  stop(): void
  setSpeed(speed: Speed): void
  isRunning(): boolean
}

interface SimulationOptions {
  onEvent: (event: BusinessEvent) => void
  getInventory: () => readonly InventoryRow[]
  rng?: Rng
  /** Base ms between ticks at 1x. */
  baseIntervalMs?: number
}

export function createSimulation({
  onEvent,
  getInventory,
  rng = Math.random,
  baseIntervalMs = 2600,
}: SimulationOptions): SimulationHandle {
  let timer: ReturnType<typeof setInterval> | null = null

  const tick = () => {
    onEvent(generateEvent(rng, Date.now(), getInventory()))
    // A second event in the same tick ~18% of the time keeps the feed organic.
    if (rng() < 0.18) onEvent(generateEvent(rng, Date.now(), getInventory()))
  }

  const start = (speed: Speed) => {
    if (timer) clearInterval(timer)
    timer = setInterval(tick, Math.round(baseIntervalMs / speed))
  }

  return {
    start,
    stop() {
      if (timer) clearInterval(timer)
      timer = null
    },
    setSpeed(speed: Speed) {
      if (timer) start(speed)
    },
    isRunning: () => timer !== null,
  }
}
