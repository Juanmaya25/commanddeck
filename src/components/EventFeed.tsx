import { PRODUCT_BY_ID } from '../data/catalog'
import { fmtUSD, timeAgo } from '../lib/format'
import { useStore } from '../store/useStore'
import type { BusinessEvent } from '../types'
import { IconTruck, IconUp, IconWallet } from './icons'

function row(ev: BusinessEvent) {
  if (ev.type === 'sale') {
    const { order } = ev
    return {
      kind: 'sale' as const,
      icon: <IconUp />,
      title: order.customer,
      sub: `${order.channel} · ${order.region}`,
      amount: `+${fmtUSD(order.total)}`,
      amountClass: 'up',
    }
  }
  if (ev.type === 'expense') {
    return {
      kind: 'expense' as const,
      icon: <IconWallet />,
      title: ev.note,
      sub: ev.category,
      amount: `−${fmtUSD(ev.amount)}`,
      amountClass: 'down',
    }
  }
  const name = PRODUCT_BY_ID[ev.productId]?.name ?? ev.productId
  return {
    kind: 'restock' as const,
    icon: <IconTruck />,
    title: `Restock — ${name}`,
    sub: 'Supplier delivery received',
    amount: `+${ev.qty}`,
    amountClass: '',
  }
}

export function EventFeed() {
  const events = useStore((s) => s.events)
  const running = useStore((s) => s.running)

  return (
    <div className="card">
      <div className="card__head">
        <div>
          <div className="card__title">Live activity</div>
          <div className="card__sub">Sales, expenses and restocks as they happen</div>
        </div>
        <span className="live">
          <span className={`dot ${running ? 'dot--live' : ''}`} />
          {events.length} events
        </span>
      </div>

      {events.length === 0 ? (
        <div style={{ color: 'var(--text-3)', fontSize: 13, padding: '24px 0', textAlign: 'center' }}>
          Press <b>Run</b> to start the live feed.
        </div>
      ) : (
        <div className="feed">
          {events.map((ev) => {
            const r = row(ev)
            return (
              <div key={ev.id} className={`ev ev--${r.kind}`}>
                <span className="ev__icon">{r.icon}</span>
                <div className="ev__main">
                  <div className="ev__title">{r.title}</div>
                  <div className="ev__sub">{r.sub}</div>
                </div>
                <div>
                  <div className={`ev__amt ${r.amountClass}`}>{r.amount}</div>
                  <div className="ev__time">{timeAgo(ev.ts)}</div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
