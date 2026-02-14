import { useState } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { format, parseISO } from 'date-fns'
import type { AnalyticsOverview } from '@/lib/types'
import { zoneColor } from '@/lib/colors'
import { ChartTooltip } from './chart-tooltip'

function formatNum(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

export function StackedRequestsChart({ data }: { data: AnalyticsOverview }) {
  const [hoveredZone, setHoveredZone] = useState<string | null>(null)

  // reshape into recharts format: each row has date + one key per zone
  const chartData = data.dates.map((date) => {
    const row: Record<string, string | number> = { date }
    for (const zone of data.zones) {
      const day = zone.daily.find((d) => d.date === date)
      row[zone.name] = day?.requests ?? 0
    }
    return row
  })

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-800 p-4">
      <h3 className="text-sm font-medium text-gray-300 mb-4">HTTP Requests (stacked)</h3>
      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis
            dataKey="date"
            tick={{ fill: '#9ca3af', fontSize: 11 }}
            tickFormatter={(v) => format(parseISO(v), 'MMM d')}
          />
          <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} tickFormatter={formatNum} />
          <Tooltip content={<ChartTooltip activeZone={hoveredZone} />} />
          {data.zones.map((zone, i) => (
            <Area
              key={zone.id}
              type="monotone"
              dataKey={zone.name}
              stackId="requests"
              stroke={zoneColor(i)}
              fill={zoneColor(i)}
              fillOpacity={0.6}
              onMouseEnter={() => setHoveredZone(zone.name)}
              onMouseLeave={() => setHoveredZone(null)}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
