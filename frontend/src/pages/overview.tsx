import { useState } from 'react'
import { useZones } from '@/hooks/use-zones'
import { useAnalyticsOverview } from '@/hooks/use-analytics'
import { StackedRequestsChart } from '@/components/overview/stacked-requests-chart'
import { StackedVisitorsChart } from '@/components/overview/stacked-visitors-chart'
import { ZoneSummaryCards } from '@/components/overview/zone-summary-cards'
import { Loader2 } from 'lucide-react'

const RANGES = ['7d', '30d', '90d'] as const

export function OverviewPage() {
  const [range, setRange] = useState<string>('30d')
  const { data: zones, isLoading: zonesLoading } = useZones()
  const { data: analytics, isLoading: analyticsLoading } = useAnalyticsOverview(range)

  const loading = zonesLoading || analyticsLoading

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Overview</h1>
        <div className="flex gap-1 bg-gray-900 border border-gray-800 rounded-lg p-1">
          {RANGES.map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1 text-xs rounded-md transition-colors ${
                range === r
                  ? 'bg-gray-700 text-white'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-5 h-5 animate-spin text-gray-500" />
        </div>
      )}

      {analytics && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <StackedRequestsChart data={analytics} />
          <StackedVisitorsChart data={analytics} />
        </div>
      )}

      {zones && <ZoneSummaryCards zones={zones} analytics={analytics} />}
    </div>
  )
}
