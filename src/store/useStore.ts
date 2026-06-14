import { create } from 'zustand'
import { buildSeed } from '../data/seed'
import { foldEvent, type BusinessState } from '../engine/reducer'
import { createSimulation, type SimulationHandle } from '../engine/simulation'
import { ask } from '../copilot/copilot'
import { uid } from '../lib/rng'
import type { BusinessEvent, ChatMessage, Speed, View } from '../types'

export interface StoreState extends BusinessState {
  running: boolean
  speed: Speed
  view: View
  chat: ChatMessage[]
  thinking: boolean

  start: () => void
  stop: () => void
  toggle: () => void
  setSpeed: (speed: Speed) => void
  setView: (view: View) => void
  applyEvent: (event: BusinessEvent) => void
  sendMessage: (text: string) => void
}

const WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text:
    "Hi — I'm the CommandDeck copilot. Ask me about sales, margin, cash, expenses, regions or inventory and I'll answer from the live data.",
  ts: Date.now(),
}

// The simulation lives outside React state: it is an imperative timer, not data.
let sim: SimulationHandle | null = null

export const useStore = create<StoreState>((set, get) => {
  const seed = buildSeed()

  return {
    ...seed,
    events: [],
    running: false,
    speed: 1,
    view: 'overview',
    chat: [WELCOME],
    thinking: false,

    applyEvent: (event) => set((s) => foldEvent(s, event)),

    start: () => {
      if (!sim) {
        sim = createSimulation({
          onEvent: (event) => get().applyEvent(event),
          getInventory: () => get().inventory,
        })
      }
      sim.start(get().speed)
      set({ running: true })
    },

    stop: () => {
      sim?.stop()
      set({ running: false })
    },

    toggle: () => (get().running ? get().stop() : get().start()),

    setSpeed: (speed) => {
      set({ speed })
      if (get().running) sim?.setSpeed(speed)
    },

    setView: (view) => set({ view }),

    sendMessage: (text) => {
      const trimmed = text.trim()
      if (!trimmed) return
      const userMsg: ChatMessage = { id: uid('msg'), role: 'user', text: trimmed, ts: Date.now() }
      set((s) => ({ chat: [...s.chat, userMsg], thinking: true }))

      // A short, deliberate pause so the copilot reads like an assistant
      // composing a reply rather than a synchronous lookup.
      window.setTimeout(() => {
        const answer = ask(trimmed, get())
        const factLine =
          answer.facts && answer.facts.length > 0
            ? '\n' + answer.facts.map((f) => `• ${f.label}: ${f.value}`).join('\n')
            : ''
        const reply: ChatMessage = {
          id: uid('msg'),
          role: 'assistant',
          text: answer.text + factLine,
          ts: Date.now(),
        }
        set((s) => ({ chat: [...s.chat, reply], thinking: false }))
      }, 480)
    },
  }
})
