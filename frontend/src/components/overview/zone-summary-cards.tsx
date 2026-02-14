import { Link } from 'react-router-dom'
import { Globe, ArrowRight } from 'lucide-react'
import { AreaChart, Area, ResponsiveContainer, YAxis } from 'recharts'
import type { Zone, AnalyticsOverview, ZoneAnalytics } from '@/lib/types'
import { cn } from '@/lib/cn'

function formatNum(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

interface Props {
  zones: Zone[]
  analytics?: AnalyticsOverview
}

function Sparkline({ daily, color }: { daily: ZoneAnalytics['daily']; color: string }) {
  return (
    <ResponsiveContainer width="100%" height={40}>
      <AreaChart data={daily}>
        <YAxis hide domain={[0, 'auto']} />
        <Area
          type="monotone"
          dataKey="visitors"
          stroke={color}
          fill={color}
          fillOpacity={0.15}
          strokeWidth={1.5}
          dot={false}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function ZoneSummaryCards({ zones, analytics }: Props) {
  // enrich zones with totals, sort by requests desc
  const sorted = zones
    .map((zone) => {
      const za = analytics?.zones.find((z) => z.id === zone.id)
      const totalReqs = za?.daily.reduce((sum, d) => sum + d.requests, 0) ?? 0
      const totalVisitors = za?.daily.reduce((sum, d) => sum + d.visitors, 0) ?? 0
      return { zone, za, totalReqs, totalVisitors }
    })
    .sort((a, b) => b.totalReqs - a.totalReqs)

  return (
    <div className="space-y-2">
      {sorted.map(({ zone, za, totalReqs, totalVisitors }) => (
        <Link
          key={zone.id}
          to={`/zone/${zone.id}`}
          className="flex items-center gap-4 bg-gray-900 border border-gray-800 rounded-lg px-4 py-3 hover:border-gray-600 transition-colors group"
        >
          {/* zone name + status */}
          <div className="w-56 shrink-0">
            <div className="flex items-center gap-2 mb-1">
              <Globe className="w-4 h-4 text-gray-500 shrink-0" />
              <span className="text-sm font-medium truncate">{zone.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'inline-block w-1.5 h-1.5 rounded-full',
                  zone.status === 'active' ? 'bg-green-400' : 'bg-yellow-400',
                )}
              />
              <span className="text-xs text-gray-500">{zone.status}</span>
              <span className="text-xs text-gray-600">{zone.plan}</span>
            </div>
          </div>

          {/* stats */}
          <div className="flex gap-6 w-40 shrink-0 text-xs">
            <div>
              <div className="text-gray-400">{formatNum(totalReqs)}</div>
              <div className="text-gray-600">requests</div>
            </div>
            <div>
              <div className="text-gray-400">{formatNum(totalVisitors)}</div>
              <div className="text-gray-600">visitors</div>
            </div>
          </div>

          {/* sparkline */}
          <div className="flex-1 min-w-0">
            {za?.daily.length ? (
              <Sparkline daily={za.daily} color="#3b82f6" />
            ) : (
              <div className="h-10" />
            )}
          </div>

          <ArrowRight className="w-4 h-4 text-gray-700 group-hover:text-gray-400 transition-colors shrink-0" />
        </Link>
      ))}
    </div>
  )
}
