/** Domain model for Andina Coffee Co. — the simulated business behind CommandDeck. */

export type Region =
  | 'Colombia'
  | 'Mexico'
  | 'United States'
  | 'Brazil'
  | 'Chile'
  | 'Peru'

export type Channel = 'Online' | 'Wholesale' | 'Retail'

export type Category = 'Whole Bean' | 'Ground' | 'Drip & Cold Brew' | 'Gear'

export type ExpenseCategory =
  | 'Green Coffee'
  | 'Payroll'
  | 'Logistics'
  | 'Marketing'
  | 'Rent & Utilities'

export interface Product {
  id: string
  name: string
  category: Category
  /** Retail unit price, USD */
  price: number
  /** Unit cost, USD */
  cost: number
}

export interface OrderLine {
  productId: string
  qty: number
  unitPrice: number
}

export interface Order {
  id: string
  ts: number
  region: Region
  channel: Channel
  customer: string
  lines: OrderLine[]
  total: number
}

export type BusinessEvent =
  | { type: 'sale'; id: string; ts: number; order: Order }
  | {
      type: 'expense'
      id: string
      ts: number
      category: ExpenseCategory
      amount: number
      note: string
    }
  | { type: 'restock'; id: string; ts: number; productId: string; qty: number }

export interface InventoryRow {
  productId: string
  onHand: number
  reorderPoint: number
  /** Units already ordered from the supplier, not yet received. */
  incoming: number
}

/** One day of aggregated activity. The last entry is "today" and updates live. */
export interface DayStat {
  /** ISO date, e.g. "2026-06-12" */
  date: string
  revenue: number
  orders: number
  expenses: number
}

export interface Totals {
  revenueByRegion: Record<Region, number>
  revenueByChannel: Record<Channel, number>
  revenueByCategory: Record<Category, number>
  unitsByProduct: Record<string, number>
  expensesByCategory: Record<ExpenseCategory, number>
  cash: number
}

export type Speed = 1 | 4 | 16

export type View = 'overview' | 'sales' | 'inventory' | 'finance'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  ts: number
}
