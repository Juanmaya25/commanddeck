import { describe, expect, it } from 'vitest'
import { getStockStatus } from './stock'

describe('getStockStatus', () => {
  it('is "out" only at exactly zero', () => {
    expect(getStockStatus(0, 10)).toBe('out')
  })
  it('is "low" at or below the reorder point', () => {
    expect(getStockStatus(10, 10)).toBe('low')
    expect(getStockStatus(4, 10)).toBe('low')
  })
  it('is "ok" above the reorder point', () => {
    expect(getStockStatus(11, 10)).toBe('ok')
  })
})
