import { describe, expect, it } from 'vitest'
import { int, mulberry32, pick, range, weighted } from './rng'

describe('mulberry32', () => {
  it('is deterministic for a given seed', () => {
    const a = mulberry32(42)
    const b = mulberry32(42)
    expect([a(), a(), a()]).toEqual([b(), b(), b()])
  })
  it('produces values in [0, 1)', () => {
    const r = mulberry32(7)
    for (let i = 0; i < 200; i++) {
      const v = r()
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })
  it('diverges for different seeds', () => {
    expect(mulberry32(1)()).not.toBe(mulberry32(2)())
  })
})

describe('int', () => {
  it('stays within the inclusive range', () => {
    const r = mulberry32(99)
    for (let i = 0; i < 200; i++) {
      const v = int(r, 3, 8)
      expect(v).toBeGreaterThanOrEqual(3)
      expect(v).toBeLessThanOrEqual(8)
      expect(Number.isInteger(v)).toBe(true)
    }
  })
})

describe('range', () => {
  it('stays within [min, max)', () => {
    const r = mulberry32(5)
    for (let i = 0; i < 100; i++) {
      const v = range(r, 10, 20)
      expect(v).toBeGreaterThanOrEqual(10)
      expect(v).toBeLessThan(20)
    }
  })
})

describe('pick', () => {
  it('returns a member of the array', () => {
    const r = mulberry32(3)
    const arr = ['a', 'b', 'c']
    for (let i = 0; i < 30; i++) expect(arr).toContain(pick(r, arr))
  })
})

describe('weighted', () => {
  it('only returns zero-weighted entries never, heavy ones often', () => {
    const r = mulberry32(11)
    const counts: Record<string, number> = { a: 0, b: 0, z: 0 }
    const entries = [
      ['a', 90],
      ['b', 10],
      ['z', 0],
    ] as const
    for (let i = 0; i < 1000; i++) counts[weighted(r, entries)]++
    expect(counts.z).toBe(0)
    expect(counts.a).toBeGreaterThan(counts.b)
  })
})
