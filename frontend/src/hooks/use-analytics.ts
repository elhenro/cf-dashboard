import useSWR from 'swr'
import { apiFetch } from '@/lib/api'
import type { AnalyticsOverview, SecurityEvent, CacheStat, DnsRecord, WorkerScript, PagesProject } from '@/lib/types'

export function useAnalyticsOverview(range = '30d') {
  return useSWR(`analytics:${range}`, () => apiFetch<AnalyticsOverview>(`/api/analytics/overview?range=${range}`), {
    refreshInterval: 300_000,
  })
}

export function useSecurityEvents(zoneId: string | undefined, range = '24h') {
  return useSWR(
    zoneId ? `security:${zoneId}:${range}` : null,
    () => apiFetch<SecurityEvent[]>(`/api/security/${zoneId}?range=${range}`),
    { refreshInterval: 300_000 },
  )
}

export function useCacheStats(zoneId: string | undefined, range = '24h') {
  return useSWR(
    zoneId ? `cache:${zoneId}:${range}` : null,
    () => apiFetch<CacheStat[]>(`/api/cache/${zoneId}?range=${range}`),
    { refreshInterval: 300_000 },
  )
}

export function useDnsRecords(zoneId: string | undefined) {
  return useSWR(
    zoneId ? `dns:${zoneId}` : null,
    () => apiFetch<DnsRecord[]>(`/api/dns/${zoneId}`),
    { refreshInterval: 300_000 },
  )
}

export function useWorkers() {
  return useSWR('workers', () => apiFetch<WorkerScript[]>('/api/deployments/workers'), {
    refreshInterval: 60_000,
  })
}

export function usePages() {
  return useSWR('pages', () => apiFetch<PagesProject[]>('/api/deployments/pages'), {
    refreshInterval: 60_000,
  })
}
