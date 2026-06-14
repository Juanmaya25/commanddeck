import { useMemo } from 'react'
import { BreakdownBars, Donut, SERIES_COLORS, TrendArea } from '../components/charts'
import { EventFeed } from '../components/EventFeed'
import { Kpi } from '../components/Kpi'
import {
  cash,
  grossMarginPct,
  ordersToday,
  revenueByChannel,
  revenueByRegion,
  revenueToday,
  topProducts,
} from '../engine/metrics'
import { fmtNum, fmtPct, fmtUSD } from '../lib/format'
import { useStore } from '../store/useStore'

export function Overview() {
  const days = useStore((s) => s.days)
  const totals = useStore((s) => s.totals)
  const revToday = useStore(revenueToday)
  const ordToday = useStore(ordersToday)
  const cashV = useStore(cash)
  const margin = useMemo(() => grossMarginPct(totals), [totals])
  const regions = useMemo(() => revenueByRegion(totals), [totals])
  const channels = useMemo(() => revenueByChannel(totals), [totals])
  const top = useMemo(() => topProducts(totals, 5), [totals])

  const trend = days.slice(-30)
  // 30-day revenue vs the previous 30 completed days (excludes partial today).
  const completed = days.slice(0, -1)
  const last30 = completed.slice(-30)
  const prev30 = completed.slice(-60, -30)
  const sum = (arr: typeof days) => arr.reduce((s, d) => s + d.revenue, 0)
  const rev30 = sum(last30)
  const delta30 = prev30.length ? ((rev30 - sum(prev30)) / sum(prev30)) * 100 : 0
  const spark = trend.map((d) => d.revenue)

  return (
    <div className="fade-in">
      <div className="view-head">
        <h1>Overview</h1>
        <p>Everything that matters about the business, updating in real time.</p>
      </div>

      <div className="grid cols-4 mb">
        <Kpi label="Revenue today" value={fmtUSD(revToday)} spark={spark.slice(-14)} />
        <Kpi label="Revenue · 30 days" value={fmtUSD(rev30)} delta={delta30} />
        <Kpi label="Gross margin" value={fmtPct(margin).replace('+', '')} sparkColor="var(--violet)" />
        <Kpi label="Cash on hand" value={fmtUSD(cashV)} />
      </div>

      <div className="grid cols-3-2 mb">
        <div className="card">
          <div className="card__head">
            <div>
              <div className="card__title">Revenue trend</div>
              <div className="card__sub">Last 30 days · {fmtNum(ordToday)} orders today</div>
            </div>
          </div>
          <TrendArea data={trend} />
        </div>
        <EventFeed />
      </div>

      <div className="grid cols-3">
        <div className="card">
          <div className="card__title">By region</div>
          <div className="card__sub">Trailing 30 days</div>
          <BreakdownBars rows={regions} />
        </div>

        <div className="card">
          <div className="card__title">By channel</div>
          <div className="card__sub">Share of revenue</div>
          <Donut data={channels} />
          <div className="legend" style={{ justifyContent: 'center', marginTop: 6 }}>
            {channels.map((c, i) => (
              <span key={c.key}>
                <i style={{ background: SERIES_COLORS[i % SERIES_COLORS.length] }} />
                {c.key}
              </span>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card__title">Top products</div>
          <div className="card__sub">By revenue</div>
          <table className="tbl">
            <tbody>
              {top.map((t) => (
                <tr key={t.product.id}>
                  <td>{t.product.name}</td>
                  <td className="num" style={{ color: 'var(--text-2)' }}>
                    {fmtNum(t.units)}
                  </td>
                  <td className="num" style={{ color: 'var(--mint)', fontWeight: 600 }}>
                    {fmtUSD(t.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
