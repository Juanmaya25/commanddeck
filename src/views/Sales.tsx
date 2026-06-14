import { useMemo } from 'react'
import { BreakdownBars, Donut, SERIES_COLORS } from '../components/charts'
import { Kpi } from '../components/Kpi'
import { PRODUCT_BY_ID } from '../data/catalog'
import {
  ordersToday,
  revenue30,
  revenueByCategory,
  revenueByRegion,
  revenueToday,
  topProducts,
} from '../engine/metrics'
import { fmtNum, fmtUSD, timeAgo } from '../lib/format'
import { useStore } from '../store/useStore'

export function Sales() {
  const days = useStore((s) => s.days)
  const orders = useStore((s) => s.orders)
  const totals = useStore((s) => s.totals)
  const revToday = useStore(revenueToday)
  const ordToday = useStore(ordersToday)
  const rev30 = useStore(revenue30)
  const categories = useMemo(() => revenueByCategory(totals), [totals])
  const regions = useMemo(() => revenueByRegion(totals), [totals])
  const top = useMemo(() => topProducts(totals, 6), [totals])

  const orders30 = days.slice(-30).reduce((s, d) => s + d.orders, 0)
  const avgOrder = orders30 ? rev30 / orders30 : 0

  return (
    <div className="fade-in">
      <div className="view-head">
        <h1>Sales</h1>
        <p>Orders, channels and product performance.</p>
      </div>

      <div className="grid cols-4 mb">
        <Kpi label="Revenue today" value={fmtUSD(revToday)} />
        <Kpi label="Orders today" value={fmtNum(ordToday)} />
        <Kpi label="Avg order value" value={fmtUSD(avgOrder)} sparkColor="var(--info)" />
        <Kpi label="Revenue · 30 days" value={fmtUSD(rev30)} />
      </div>

      <div className="grid cols-3 mb">
        <div className="card">
          <div className="card__title">By category</div>
          <div className="card__sub">Trailing 30 days</div>
          <BreakdownBars rows={categories} />
        </div>
        <div className="card">
          <div className="card__title">By region</div>
          <div className="card__sub">Share of revenue</div>
          <Donut data={regions} />
          <div className="legend" style={{ justifyContent: 'center', marginTop: 6 }}>
            {regions.slice(0, 3).map((c, i) => (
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
                  <td className="num" style={{ color: 'var(--mint)', fontWeight: 600 }}>
                    {fmtUSD(t.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card__title">Recent orders</div>
        <div className="card__sub">Most recent first</div>
        <div style={{ overflowX: 'auto' }}>
          <table className="tbl" style={{ minWidth: 620 }}>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Channel</th>
                <th>Region</th>
                <th>Items</th>
                <th style={{ textAlign: 'right' }}>Total</th>
                <th style={{ textAlign: 'right' }}>When</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 12).map((o) => (
                <tr key={o.id}>
                  <td style={{ fontWeight: 600 }}>{o.customer}</td>
                  <td style={{ color: 'var(--text-2)' }}>{o.channel}</td>
                  <td style={{ color: 'var(--text-2)' }}>{o.region}</td>
                  <td style={{ color: 'var(--text-2)' }}>
                    {o.lines.reduce((s, l) => s + l.qty, 0)} ×{' '}
                    {PRODUCT_BY_ID[o.lines[0].productId]?.name.split(' ')[0]}
                    {o.lines.length > 1 ? ` +${o.lines.length - 1}` : ''}
                  </td>
                  <td className="num" style={{ color: 'var(--mint)', fontWeight: 600 }}>
                    {fmtUSD(o.total)}
                  </td>
                  <td className="num" style={{ color: 'var(--text-3)' }}>
                    {timeAgo(o.ts)}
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
