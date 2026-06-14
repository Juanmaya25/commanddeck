import { describe, expect, it } from 'vitest'
import { buildSeed } from '../data/seed'
import type { BusinessState } from '../engine/reducer'
import { ask, SUGGESTED_QUESTIONS } from './copilot'

// A fixed seed + clock makes every copilot answer reproducible.
const state = (): BusinessState => ({ ...buildSeed(73214, Date.UTC(2026, 5, 12, 15)), events: [] })

describe('ask — intent routing', () => {
  it('answers inventory questions with reorder details', () => {
    const a = ask('what needs reordering?', state())
    expect(a.text.toLowerCase()).toMatch(/reorder|inventory|healthy/)
    expect(a.facts && a.facts.length).toBeGreaterThan(0)
  })

  it('answers margin questions with a percentage', () => {
    const a = ask("what's our gross margin?", state())
    expect(a.text).toMatch(/%/)
  })

  it('answers region questions with a region name', () => {
    const a = ask('which region sells the most?', state())
    expect(a.text).toMatch(/Colombia|Mexico|United States|Brazil|Chile|Peru/)
  })

  it('answers expense questions with the biggest cost line', () => {
    const a = ask("what's our biggest expense?", state())
    expect(a.text.toLowerCase()).toMatch(/green coffee|payroll|logistics|marketing|rent/)
  })

  it('answers cash questions with a dollar figure', () => {
    const a = ask('how much cash do we have?', state())
    expect(a.text).toMatch(/\$[\d,]/)
  })

  it('answers today/sales questions', () => {
    const a = ask('how are sales today?', state())
    expect(a.text.toLowerCase()).toMatch(/today|month-to-date/)
  })

  it('falls back gracefully on unknown questions', () => {
    const a = ask('what is the meaning of life?', state())
    expect(a.text.toLowerCase()).toMatch(/sales|revenue|margin|inventory/)
    expect(a.facts).toBeUndefined()
  })

  it('treats greetings as help', () => {
    const a = ask('hello', state())
    expect(a.text.length).toBeGreaterThan(0)
  })
})

describe('SUGGESTED_QUESTIONS', () => {
  it('every suggested prompt resolves to a real (non-fallback) answer', () => {
    const fallback = ask('zzz nonsense zzz', state()).text
    for (const q of SUGGESTED_QUESTIONS) {
      expect(ask(q, state()).text, q).not.toBe(fallback)
    }
  })
})
