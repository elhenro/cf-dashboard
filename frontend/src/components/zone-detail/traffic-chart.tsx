import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { format, parseISO } from 'date-fns'
import type { DailyStats } from '@/lib/types'

function formatNum(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

export function TrafficChart({ daily }: { daily: DailyStats[] }) {
  return (
    <div className="bg-gray-900 rounded-lg border border-gray-800 p-4">
      <h3 className="text-sm font-medium text-gray-300 mb-4">Requests & Visitors</h3>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={daily}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis
            dataKey="date"
            tick={{ fill: '#9ca3af', fontSize: 11 }}
            tickFormatter={(v) => format(parseISO(v), 'MMM d')}
          />
          <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} tickFormatter={formatNum} />
          <Tooltip
            contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: 8 }}
            labelFormatter={(v) => format(parseISO(v as string), 'MMM d, yyyy')}
          />
          <Line type="monotone" dataKey="requests" stroke="#3b82f6" dot={false} strokeWidth={2} />
          <Line type="monotone" dataKey="visitors" stroke="#22c55e" dot={false} strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
