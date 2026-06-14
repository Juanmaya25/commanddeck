import { useEffect, useState } from 'react'
import { COMPANY } from '../data/catalog'
import { useStore } from '../store/useStore'
import type { Speed } from '../types'
import { IconPause, IconPlay } from './icons'

const SPEEDS: Speed[] = [1, 4, 16]

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])
  return (
    <span className="clock">
      {now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
    </span>
  )
}

export function Topbar() {
  const running = useStore((s) => s.running)
  const speed = useStore((s) => s.speed)
  const toggle = useStore((s) => s.toggle)
  const setSpeed = useStore((s) => s.setSpeed)

  return (
    <header className="topbar">
      <div className="topbar__co">
        <b>{COMPANY.name}</b>
        <span>{COMPANY.hq} · live read model</span>
      </div>

      <div className="spacer" />

      <span className="live">
        <span className={`dot ${running ? 'dot--live' : ''}`} />
        {running ? 'Live' : 'Paused'}
      </span>

      <div className="seg" role="group" aria-label="Simulation speed">
        {SPEEDS.map((s) => (
          <button key={s} className={s === speed ? 'on' : ''} onClick={() => setSpeed(s)}>
            {s}×
          </button>
        ))}
      </div>

      <button className={`btn ${running ? '' : 'btn--go'}`} onClick={toggle}>
        {running ? <IconPause width={15} height={15} /> : <IconPlay width={15} height={15} />}
        {running ? 'Pause' : 'Run'}
      </button>

      <Clock />
    </header>
  )
}
