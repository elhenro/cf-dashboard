import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { useZones } from '@/hooks/use-zones'
import { useAnalyticsOverview, useSecurityEvents, useCacheStats, useDnsRecords } from '@/hooks/use-analytics'
import { TrafficChart } from '@/components/zone-detail/traffic-chart'
import { SecurityEvents } from '@/components/zone-detail/security-events'
import { CacheStats } from '@/components/zone-detail/cache-stats'
import { DnsTable } from '@/components/zone-detail/dns-table'

export function ZoneDetailPage() {
  const { zoneId } = useParams<{ zoneId: string }>()
  const { data: zones } = useZones()
  const { data: analytics } = useAnalyticsOverview('30d')
  const { data: securityEvents, isLoading: secLoading } = useSecurityEvents(zoneId)
  const { data: cacheStats, isLoading: cacheLoading } = useCacheStats(zoneId)
  const { data: dnsRecords, isLoading: dnsLoading } = useDnsRecords(zoneId)

  const zone = zones?.find((z) => z.id === zoneId)
  const zoneAnalytics = analytics?.zones.find((z) => z.id === zoneId)
  const loading = secLoading || cacheLoading || dnsLoading

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/" className="text-gray-500 hover:text-gray-300 transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-xl font-semibold">{zone?.name ?? zoneId}</h1>
        {zone && (
          <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded">
            {zone.plan}
          </span>
        )}
      </div>

      {loading && (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="w-5 h-5 animate-spin text-gray-500" />
        </div>
      )}

      {zoneAnalytics && <TrafficChart daily={zoneAnalytics.daily} />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {securityEvents && <SecurityEvents events={securityEvents} />}
        {cacheStats && <CacheStats stats={cacheStats} />}
      </div>

      {dnsRecords && <DnsTable records={dnsRecords} />}
    </div>
  )
}
