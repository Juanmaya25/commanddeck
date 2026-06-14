import { useMemo } from 'react'
import { BreakdownBars } from '../components/charts'
import { Kpi } from '../components/Kpi'
import { PRODUCT_BY_ID } from '../data/catalog'
import {
  cash,
  expenses30,
  expensesByCategory,
  grossMarginPct,
  profit30,
  revenue30,
} from '../engine/metrics'
import { fmtPct, fmtUSD } from '../lib/format'
import { useStore } from '../store/useStore'

export function Finance() {
  const totals = useStore((s) => s.totals)
  const cashV = useStore(cash)
  const rev30 = useStore(revenue30)
  const exp30 = useStore(expenses30)
  const net = useStore(profit30)
  const margin = useMemo(() => grossMarginPct(totals), [totals])
  const expenses = useMemo(() => expensesByCategory(totals), [totals])
  const units = totals.unitsByProduct

  // COGS from the product mix, so the P&L ties back to real unit economics.
  const cogs = Object.entries(units).reduce((s, [id, u]) => {
    const p = PRODUCT_BY_ID[id]
    return p ? s + u * p.cost : s
  }, 0)
  const productRevenue = Object.entries(units).reduce((s, [id, u]) => {
    const p = PRODUCT_BY_ID[id]
    return p ? s + u * p.price : s
  }, 0)
  const grossProfit = productRevenue - cogs

  const pnl: { label: string; value: number; strong?: boolean; tone?: string }[] = [
    { label: 'Product revenue (30d)', value: productRevenue },
    { label: 'Cost of goods sold', value: -cogs, tone: 'var(--text-2)' },
    { label: 'Gross profit', value: grossProfit, strong: true, tone: 'var(--pos)' },
    { label: 'Operating expenses', value: -exp30, tone: 'var(--text-2)' },
    { label: 'Net (trailing 30d)', value: net, strong: true, tone: net >= 0 ? 'var(--pos)' : 'var(--neg)' },
  ]

  return (
    <div className="fade-in">
      <div className="view-head">
        <h1>Finance</h1>
        <p>Cash, margin and where the money goes.</p>
      </div>

      <div className="grid cols-4 mb">
        <Kpi label="Cash on hand" value={fmtUSD(cashV)} />
        <Kpi label="Revenue · 30 days" value={fmtUSD(rev30)} />
        <Kpi label="Expenses · 30 days" value={fmtUSD(exp30)} sparkColor="var(--warn)" />
        <Kpi label="Gross margin" value={fmtPct(margin).replace('+', '')} sparkColor="var(--violet)" />
      </div>

      <div className="grid cols-2">
        <div className="card">
          <div className="card__title">P&amp;L summary</div>
          <div className="card__sub">Trailing 30 days · derived from unit economics</div>
          <table className="tbl">
            <tbody>
              {pnl.map((r) => (
                <tr key={r.label}>
                  <td style={{ fontWeight: r.strong ? 700 : 400 }}>{r.label}</td>
                  <td
                    className="num"
                    style={{ fontWeight: r.strong ? 700 : 500, color: r.tone ?? 'var(--text)' }}
                  >
                    {r.value < 0 ? `−${fmtUSD(-r.value)}` : fmtUSD(r.value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="card__title">Operating expenses</div>
          <div className="card__sub">By category · trailing 30 days</div>
          <BreakdownBars rows={expenses} />
        </div>
      </div>
    </div>
  )
}
