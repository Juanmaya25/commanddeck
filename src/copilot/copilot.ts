import { fmtNum, fmtPct, fmtUSD } from '../lib/format'
import {
  cash,
  expensesByCategory,
  grossMarginPct,
  lowStock,
  ordersToday,
  profit30,
  revenueByChannel,
  revenueByRegion,
  revenueMTD,
  revenueToday,
  topProducts,
} from '../engine/metrics'
import type { BusinessState } from '../engine/reducer'

export interface CopilotAnswer {
  text: string
  /** Optional grounded figures rendered as chips under the answer. */
  facts?: { label: string; value: string }[]
}

/** Curated prompts surfaced in the UI so the demo is self-guiding. */
export const SUGGESTED_QUESTIONS: readonly string[] = [
  "How are sales today?",
  "What's our gross margin?",
  'What needs reordering?',
  'Which region sells the most?',
  "What's our biggest expense?",
  'Show me the best sellers',
]

type Intent = {
  test: (q: string) => boolean
  run: (s: BusinessState) => CopilotAnswer
}

const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w))

/**
 * A deterministic, rules-based copilot. It reads the same live read model the
 * dashboard renders, so every answer is grounded in real numbers rather than a
 * language model's guess. Swapping in an LLM later means replacing only this
 * file — the calling surface (`ask`) stays the same.
 */
const INTENTS: Intent[] = [
  {
    test: (q) => has(q, 'reorder', 'restock', 'low stock', 'running low', 'out of stock', 'inventory'),
    run: (s) => {
      const low = lowStock(s.inventory)
      if (low.length === 0) {
        return { text: 'Inventory is healthy — every SKU is above its reorder point right now.' }
      }
      const worst = low[0]
      const names = low.map((r) => r.product.name).join(', ')
      return {
        text:
          `${low.length} ${low.length === 1 ? 'SKU is' : 'SKUs are'} at or below the reorder point: ${names}. ` +
          `${worst.product.name} is the tightest at ${fmtNum(worst.onHand)} on hand vs a ${fmtNum(worst.reorderPoint)} reorder point` +
          `${worst.incoming > 0 ? `, with ${fmtNum(worst.incoming)} already inbound` : ''}.`,
        facts: low.slice(0, 3).map((r) => ({
          label: r.product.name,
          value: `${fmtNum(r.onHand)} / ${fmtNum(r.reorderPoint)}`,
        })),
      }
    },
  },
  {
    test: (q) => has(q, 'margin', 'profitability', 'profitable'),
    run: (s) => ({
      text:
        `Blended gross margin is ${fmtPct(grossMarginPct(s.totals))} across the current product mix. ` +
        `Gear and the Geisha microlot carry the richest margins; ground coffee is the thinnest.`,
      facts: [{ label: 'Gross margin', value: fmtPct(grossMarginPct(s.totals)) }],
    }),
  },
  {
    test: (q) => has(q, 'profit', 'net', 'bottom line', 'making money'),
    run: (s) => {
      const p = profit30(s)
      return {
        text:
          `Over the trailing 30 days the business netted ${fmtUSD(p)} after operating expenses` +
          `${p > 0 ? '' : ' — spending outpaced revenue this window'}. Cash on hand is ${fmtUSD(cash(s))}.`,
        facts: [
          { label: '30-day net', value: fmtUSD(p) },
          { label: 'Cash', value: fmtUSD(cash(s)) },
        ],
      }
    },
  },
  {
    test: (q) => has(q, 'cash', 'runway', 'bank', 'balance'),
    run: (s) => ({
      text: `Cash position is ${fmtUSD(cash(s))}. It moves in real time as sales land and expenses post.`,
      facts: [{ label: 'Cash', value: fmtUSD(cash(s)) }],
    }),
  },
  {
    test: (q) => has(q, 'region', 'country', 'geography', 'where'),
    run: (s) => {
      const r = revenueByRegion(s.totals)
      const top = r[0]
      return {
        text:
          `${top.key} leads with ${fmtUSD(top.value)} (${fmtPct(top.share * 100).replace('+', '')} of revenue), ` +
          `followed by ${r[1].key} and ${r[2].key}.`,
        facts: r.slice(0, 3).map((b) => ({ label: b.key, value: fmtUSD(b.value) })),
      }
    },
  },
  {
    test: (q) => has(q, 'channel', 'online', 'wholesale', 'retail'),
    run: (s) => {
      const c = revenueByChannel(s.totals)
      return {
        text: `By channel: ${c.map((b) => `${b.key} ${fmtUSD(b.value)}`).join(', ')}. ${c[0].key} is the largest book.`,
        facts: c.map((b) => ({ label: b.key, value: fmtUSD(b.value) })),
      }
    },
  },
  {
    test: (q) => has(q, 'expense', 'cost', 'spend', 'spending'),
    run: (s) => {
      const e = expensesByCategory(s.totals)
      const top = e[0]
      return {
        text:
          `Biggest expense line is ${top.key} at ${fmtUSD(top.value)} ` +
          `(${fmtPct(top.share * 100).replace('+', '')} of spend) over the last 30 days.`,
        facts: e.slice(0, 3).map((b) => ({ label: b.key, value: fmtUSD(b.value) })),
      }
    },
  },
  {
    test: (q) => has(q, 'best seller', 'best-seller', 'top product', 'best product', 'top seller', 'popular'),
    run: (s) => {
      const top = topProducts(s.totals, 3)
      return {
        text: `Top sellers by revenue: ${top.map((t) => `${t.product.name} (${fmtUSD(t.revenue)})`).join(', ')}.`,
        facts: top.map((t) => ({ label: t.product.name, value: `${fmtNum(t.units)} units` })),
      }
    },
  },
  {
    test: (q) => has(q, 'sales today', 'today', 'how are sales', 'how is today', "how's today"),
    run: (s) => ({
      text:
        `Today so far: ${fmtUSD(revenueToday(s))} across ${fmtNum(ordersToday(s))} orders. ` +
        `Month-to-date revenue is ${fmtUSD(revenueMTD(s))}.`,
      facts: [
        { label: 'Revenue today', value: fmtUSD(revenueToday(s)) },
        { label: 'Orders today', value: fmtNum(ordersToday(s)) },
        { label: 'MTD', value: fmtUSD(revenueMTD(s)) },
      ],
    }),
  },
  {
    test: (q) => has(q, 'revenue', 'sales', 'selling', 'sold', 'income'),
    run: (s) => ({
      text:
        `Revenue today is ${fmtUSD(revenueToday(s))} and month-to-date is ${fmtUSD(revenueMTD(s))}, ` +
        `from ${fmtNum(ordersToday(s))} orders so far today.`,
      facts: [
        { label: 'Today', value: fmtUSD(revenueToday(s)) },
        { label: 'MTD', value: fmtUSD(revenueMTD(s)) },
      ],
    }),
  },
]

const FALLBACK: CopilotAnswer = {
  text:
    "I can answer questions about sales, revenue, margin, cash, expenses, regions, channels and inventory. " +
    'Try one of the suggested prompts.',
}

/** Resolve a natural-language question against the live business state. */
export function ask(question: string, state: BusinessState): CopilotAnswer {
  const q = question.toLowerCase().trim()
  if (q.length === 0) return FALLBACK
  if (has(q, 'help', 'what can you', 'hello', 'hi ', 'hey')) {
    return { text: FALLBACK.text }
  }
  const intent = INTENTS.find((i) => i.test(q))
  return intent ? intent.run(state) : FALLBACK
}
