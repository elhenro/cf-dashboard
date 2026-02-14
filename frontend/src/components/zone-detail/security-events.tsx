import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { format, parseISO } from 'date-fns'
import type { SecurityEvent } from '@/lib/types'

const ACTION_COLORS: Record<string, string> = {
  block: '#ef4444',
  challenge: '#f97316',
  jschallenge: '#eab308',
  managed_challenge: '#a855f7',
  allow: '#22c55e',
  log: '#6b7280',
}

export function SecurityEvents({ events }: { events: SecurityEvent[] }) {
  // pivot: group by hour, split by action
  const byHour = new Map<string, Record<string, number>>()
  for (const e of events) {
    const hour = e.dimensions.datetimeHour
    if (!byHour.has(hour)) byHour.set(hour, {})
    const row = byHour.get(hour)!
    row[e.dimensions.action] = (row[e.dimensions.action] ?? 0) + e.count
  }

  const actions = [...new Set(events.map((e) => e.dimensions.action))]
  const chartData = [...byHour.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([hour, actions]) => ({ hour, ...actions }))

  if (!chartData.length) {
    return (
      <div className="bg-gray-900 rounded-lg border border-gray-800 p-4">
        <h3 className="text-sm font-medium text-gray-300 mb-2">Security Events</h3>
        <p className="text-xs text-gray-500">No events in this period</p>
      </div>
    )
  }

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-800 p-4">
      <h3 className="text-sm font-medium text-gray-300 mb-4">Security Events</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis
            dataKey="hour"
            tick={{ fill: '#9ca3af', fontSize: 11 }}
            tickFormatter={(v) => format(parseISO(v), 'HH:mm')}
          />
          <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} />
          <Tooltip
            contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: 8 }}
          />
          <Legend />
          {actions.map((action) => (
            <Bar
              key={action}
              dataKey={action}
              stackId="security"
              fill={ACTION_COLORS[action] ?? '#6b7280'}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
