import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import type { CacheStat } from '@/lib/types'

function formatBytes(b: number) {
  if (b >= 1e9) return `${(b / 1e9).toFixed(1)} GB`
  if (b >= 1e6) return `${(b / 1e6).toFixed(1)} MB`
  if (b >= 1e3) return `${(b / 1e3).toFixed(1)} KB`
  return `${b} B`
}

function formatNum(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

export function CacheStats({ stats }: { stats: CacheStat[] }) {
  const totalReqs = stats.reduce((sum, s) => sum + s.sum.requests, 0)
  const cachedReqs = stats.reduce((sum, s) => sum + s.sum.cachedRequests, 0)
  const hitRate = totalReqs > 0 ? ((cachedReqs / totalReqs) * 100).toFixed(1) : '0'
  const totalBytes = stats.reduce((sum, s) => sum + s.sum.bytes, 0)
  const cachedBytes = stats.reduce((sum, s) => sum + s.sum.cachedBytes, 0)

  const pieData = [
    { name: 'cached', value: cachedReqs },
    { name: 'uncached', value: totalReqs - cachedReqs },
  ].filter((d) => d.value > 0)

  const COLORS = { cached: '#22c55e', uncached: '#ef4444' }

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-800 p-4">
      <h3 className="text-sm font-medium text-gray-300 mb-4">Cache Performance</h3>
      <div className="flex gap-6 mb-4 text-xs text-gray-400">
        <div>
          <span className="text-white text-lg font-semibold">{hitRate}%</span> hit rate
        </div>
        <div>
          <span className="text-white">{formatNum(cachedReqs)}</span> / {formatNum(totalReqs)} reqs
        </div>
        <div>
          <span className="text-white">{formatBytes(cachedBytes)}</span> / {formatBytes(totalBytes)}
        </div>
      </div>
      {pieData.length > 0 && (
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80}>
              {pieData.map((entry) => (
                <Cell key={entry.name} fill={COLORS[entry.name as keyof typeof COLORS] ?? '#6b7280'} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: 8 }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
