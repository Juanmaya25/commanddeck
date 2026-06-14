import { useEffect, useState } from 'react'
import { Copilot } from './components/Copilot'
import { IconSpark } from './components/icons'
import { Sidebar } from './components/Sidebar'
import { Topbar } from './components/Topbar'
import { useStore } from './store/useStore'
import { Finance } from './views/Finance'
import { Inventory } from './views/Inventory'
import { Overview } from './views/Overview'
import { Sales } from './views/Sales'

const VIEWS = {
  overview: Overview,
  sales: Sales,
  inventory: Inventory,
  finance: Finance,
} as const

export default function App() {
  const view = useStore((s) => s.view)
  const start = useStore((s) => s.start)
  const stop = useStore((s) => s.stop)
  const [copilotOpen, setCopilotOpen] = useState(false)

  // Start the live simulation on mount; stop its timer on unmount.
  useEffect(() => {
    start()
    return () => stop()
  }, [start, stop])

  const ActiveView = VIEWS[view]

  return (
    <div className="app">
      <div className="brand">
        <span className="brand__mark">C</span>
        <span className="brand__name">
          Command<b>Deck</b>
        </span>
      </div>

      <Topbar />
      <Sidebar />

      <main className="main">
        <ActiveView />
      </main>

      <Copilot open={copilotOpen} />

      <button
        className="fab"
        onClick={() => setCopilotOpen((o) => !o)}
        aria-label="Toggle copilot"
      >
        <IconSpark width={20} height={20} />
      </button>
    </div>
  )
}
