import { lowStock, revenueMTD } from '../engine/metrics'
import { fmtCompactUSD } from '../lib/format'
import { useStore } from '../store/useStore'
import type { View } from '../types'
import { IconBox, IconCart, IconGrid, IconWallet } from './icons'

const NAV: { id: View; label: string; Icon: typeof IconGrid }[] = [
  { id: 'overview', label: 'Overview', Icon: IconGrid },
  { id: 'sales', label: 'Sales', Icon: IconCart },
  { id: 'inventory', label: 'Inventory', Icon: IconBox },
  { id: 'finance', label: 'Finance', Icon: IconWallet },
]

export function Sidebar() {
  const view = useStore((s) => s.view)
  const setView = useStore((s) => s.setView)
  const mtd = useStore(revenueMTD)
  const lowCount = useStore((s) => lowStock(s.inventory).length)

  return (
    <nav className="nav">
      <div className="nav__label">Command center</div>
      {NAV.map(({ id, label, Icon }) => (
        <button
          key={id}
          className={`nav__item ${view === id ? 'on' : ''}`}
          onClick={() => setView(id)}
          aria-current={view === id ? 'page' : undefined}
        >
          <Icon />
          {label}
          {id === 'inventory' && lowCount > 0 && (
            <span className="badge badge--warn" style={{ marginLeft: 'auto' }}>
              {lowCount}
            </span>
          )}
        </button>
      ))}

      <div className="nav__spacer" />

      <div className="nav__card">
        <span>Revenue, month to date</span>
        <b className="mono">{fmtCompactUSD(mtd)}</b>
      </div>
    </nav>
  )
}
