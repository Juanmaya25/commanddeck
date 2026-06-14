import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { Breakdown } from '../engine/metrics'
import { fmtCompactUSD, fmtDateShort, fmtUSD } from '../lib/format'
import type { DayStat } from '../types'

export const SERIES_COLORS = ['#4fe3b0', '#5ea2ff', '#a78bfa', '#f4b44c', '#ff8da3', '#5ad1c4']

const tooltipStyle = {
  background: '#0e1219',
  border: '1px solid #2b3441',
  borderRadius: 8,
  fontSize: 12,
  color: '#e8eef5',
}

export function TrendArea({ data }: { data: DayStat[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 6, right: 6, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4fe3b0" stopOpacity={0.42} />
            <stop offset="100%" stopColor="#4fe3b0" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis
          dataKey="date"
          tickFormatter={fmtDateShort}
          tick={{ fontSize: 11, fill: '#5d6b7c' }}
          axisLine={false}
          tickLine={false}
          minTickGap={28}
        />
        <YAxis
          tickFormatter={(v) => fmtCompactUSD(v as number)}
          tick={{ fontSize: 11, fill: '#5d6b7c' }}
          axisLine={false}
          tickLine={false}
          width={48}
        />
        <Tooltip
          contentStyle={tooltipStyle}
          labelFormatter={(l) => fmtDateShort(l as string)}
          formatter={(v) => [fmtUSD(v as number), 'Revenue']}
        />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="#4fe3b0"
          strokeWidth={2}
          fill="url(#rev)"
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function Donut({ data }: { data: Breakdown[] }) {
  return (
    <ResponsiveContainer width="100%" height={180}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="key"
          cx="50%"
          cy="50%"
          innerRadius={48}
          outerRadius={72}
          paddingAngle={3}
          stroke="#0e1219"
          strokeWidth={2}
          isAnimationActive={false}
        >
          {data.map((d, i) => (
            <Cell key={d.key} fill={SERIES_COLORS[i % SERIES_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => fmtUSD(v as number)} />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function BreakdownBars({ rows, money = true }: { rows: Breakdown[]; money?: boolean }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {rows.map((r, i) => (
        <div key={r.key}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
            <span style={{ fontSize: 12.5 }}>{r.key}</span>
            <span className="mono" style={{ fontSize: 12.5, color: 'var(--text-2)' }}>
              {money ? fmtUSD(r.value) : r.value}
            </span>
          </div>
          <div className="bar">
            <span
              style={{
                width: `${Math.max(2, r.share * 100)}%`,
                background: SERIES_COLORS[i % SERIES_COLORS.length],
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
