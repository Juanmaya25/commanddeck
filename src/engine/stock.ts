export type StockStatus = 'out' | 'low' | 'ok'

/** Single source of truth for stock semantics across UI and copilot. */
export function getStockStatus(onHand: number, reorderPoint: number): StockStatus {
  if (onHand === 0) return 'out'
  if (onHand <= reorderPoint) return 'low'
  return 'ok'
}
