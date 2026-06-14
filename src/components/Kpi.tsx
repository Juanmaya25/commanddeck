import type { ReactNode } from 'react'
import { Sparkline } from './Sparkline'
import { IconDown, IconUp } from './icons'

interface Props {
  label: string
  value: string
  delta?: number
  spark?: number[]
  sparkColor?: string
  children?: ReactNode
}

export function Kpi({ label, value, delta, spark, sparkColor }: Props) {
  return (
    <div className="card kpi">
      <div className="kpi__label">{label}</div>
      {/* key={value} remounts the node on change so the flash animation replays. */}
      <div key={value} className="kpi__value mono flash">
        {value}
      </div>
      {delta !== undefined && (
        <span className={`kpi__delta ${delta >= 0 ? 'up' : 'down'}`}>
          {delta >= 0 ? <IconUp width={13} height={13} /> : <IconDown width={13} height={13} />}
          {Math.abs(delta).toFixed(1)}% vs prior
        </span>
      )}
      {spark && <Sparkline data={spark} color={sparkColor} />}
    </div>
  )
}
