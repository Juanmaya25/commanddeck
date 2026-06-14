import { Kpi } from '../components/Kpi'
import { IconAlert } from '../components/icons'
import { PRODUCT_BY_ID } from '../data/catalog'
import { getStockStatus } from '../engine/stock'
import { lowStock } from '../engine/metrics'
import { fmtNum } from '../lib/format'
import { useStore } from '../store/useStore'

const STATUS_BADGE = {
  out: { cls: 'badge--neg', label: 'Critical' },
  low: { cls: 'badge--warn', label: 'Reorder' },
  ok: { cls: 'badge--ok', label: 'Healthy' },
} as const

export function Inventory() {
  const inventory = useStore((s) => s.inventory)
  const low = lowStock(inventory)

  const totalUnits = inventory.reduce((s, r) => s + r.onHand, 0)
  const incoming = inventory.reduce((s, r) => s + r.incoming, 0)

  return (
    <div className="fade-in">
      <div className="view-head">
        <h1>Inventory</h1>
        <p>Stock health across every SKU, decremented live as orders ship.</p>
      </div>

      <div className="grid cols-4 mb">
        <Kpi label="SKUs tracked" value={fmtNum(inventory.length)} />
        <Kpi label="Units on hand" value={fmtNum(totalUnits)} />
        <Kpi label="Needs reorder" value={fmtNum(low.length)} sparkColor="var(--warn)" />
        <Kpi label="Units inbound" value={fmtNum(incoming)} sparkColor="var(--info)" />
      </div>

      {low.length > 0 && (
        <div className="card mb" style={{ borderColor: 'rgba(244,180,76,0.35)' }}>
          <div className="card__head">
            <div className="card__title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: 'var(--warn)', display: 'flex' }}>
                <IconAlert width={16} height={16} />
              </span>
              Reorder alerts
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {low.map((r) => (
              <span key={r.product.id} className="badge badge--warn">
                {r.product.name} — {fmtNum(r.onHand)} left
                {r.incoming > 0 ? ` (+${fmtNum(r.incoming)} inbound)` : ''}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <div className="card__title">All stock</div>
        <div className="card__sub">On hand vs reorder point</div>
        <div style={{ overflowX: 'auto' }}>
          <table className="tbl" style={{ minWidth: 640 }}>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Coverage</th>
                <th style={{ textAlign: 'right' }}>On hand</th>
                <th style={{ textAlign: 'right' }}>Reorder</th>
                <th style={{ textAlign: 'right' }}>Inbound</th>
                <th style={{ textAlign: 'right' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((r) => {
                const product = PRODUCT_BY_ID[r.productId]
                const status = getStockStatus(r.onHand, r.reorderPoint)
                const badge = STATUS_BADGE[status]
                const pct = Math.min(100, (r.onHand / (r.reorderPoint * 2)) * 100)
                const color = status === 'out' ? 'var(--neg)' : status === 'low' ? 'var(--warn)' : 'var(--pos)'
                return (
                  <tr key={r.productId}>
                    <td style={{ fontWeight: 600 }}>{product.name}</td>
                    <td style={{ color: 'var(--text-2)' }}>{product.category}</td>
                    <td style={{ width: 120 }}>
                      <div className="bar">
                        <span style={{ width: `${Math.max(3, pct)}%`, background: color }} />
                      </div>
                    </td>
                    <td className="num" style={{ fontWeight: 600 }}>{fmtNum(r.onHand)}</td>
                    <td className="num" style={{ color: 'var(--text-2)' }}>{fmtNum(r.reorderPoint)}</td>
                    <td className="num" style={{ color: 'var(--text-3)' }}>
                      {r.incoming > 0 ? fmtNum(r.incoming) : '—'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <span className={`badge ${badge.cls}`}>{badge.label}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
