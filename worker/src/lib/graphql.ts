import { cfGraphQL } from './cf-client'

// batch zones into aliased graphql queries to avoid complexity limits
const ZONES_PER_BATCH = 5

// httpRequests1dGroups — daily rollups, no 24h range limit
interface DailyGroup {
  sum: { requests: number; bytes: number; cachedRequests: number; cachedBytes: number }
  uniq: { uniques: number }
  dimensions: { date: string }
}

interface ZoneAnalyticsResult {
  httpRequests1dGroups: DailyGroup[]
}

export function buildBatchQuery(zones: { id: string }[], start: string, end: string): string {
  const fragments = zones.map((z, i) => {
    const alias = `zone_${i}`
    return `${alias}: zones(filter: { zoneTag: "${z.id}" }) {
      httpRequests1dGroups(
        limit: 1000
        filter: { date_geq: "${start}", date_leq: "${end}" }
        orderBy: [date_ASC]
      ) {
        sum { requests bytes cachedRequests cachedBytes }
        uniq { uniques }
        dimensions { date }
      }
    }`
  })
  return `query { viewer { ${fragments.join('\n')} } }`
}

export interface DailyStats {
  date: string
  requests: number
  visitors: number
  bytes: number
  cachedRequests: number
  cachedBytes: number
}

export interface ZoneAnalytics {
  id: string
  name: string
  daily: DailyStats[]
}

export async function fetchAllZoneAnalytics(
  token: string,
  zones: { id: string; name: string }[],
  start: string,
  end: string,
): Promise<ZoneAnalytics[]> {
  const batches: { id: string; name: string }[][] = []
  for (let i = 0; i < zones.length; i += ZONES_PER_BATCH) {
    batches.push(zones.slice(i, i + ZONES_PER_BATCH))
  }

  const results = await Promise.all(
    batches.map(async (batch) => {
      const query = buildBatchQuery(batch, start, end)
      const data = await cfGraphQL<{ viewer: Record<string, ZoneAnalyticsResult[]> }>(token, query)

      return batch.map((zone, i) => {
        const zoneData = data.viewer[`zone_${i}`]
        const groups = zoneData?.[0]?.httpRequests1dGroups ?? []
        return {
          id: zone.id,
          name: zone.name,
          daily: groups.map((g) => ({
            date: g.dimensions.date,
            requests: g.sum.requests,
            visitors: g.uniq.uniques,
            bytes: g.sum.bytes,
            cachedRequests: g.sum.cachedRequests,
            cachedBytes: g.sum.cachedBytes,
          })),
        }
      })
    }),
  )

  return results.flat()
}

// security events — still uses adaptiveGroups but with 24h range (fine for detail view)
export async function fetchSecurityEvents(
  token: string,
  zoneId: string,
  start: string,
  end: string,
) {
  const query = `query {
    viewer {
      zones(filter: { zoneTag: "${zoneId}" }) {
        firewallEventsAdaptiveGroups(
          limit: 10000
          filter: { datetime_geq: "${start}", datetime_leq: "${end}" }
          orderBy: [datetimeHour_ASC]
        ) {
          count
          dimensions { datetimeHour action }
        }
      }
    }
  }`

  interface SecurityResult {
    zones: {
      firewallEventsAdaptiveGroups: {
        count: number
        dimensions: { datetimeHour: string; action: string }
      }[]
    }[]
  }

  const data = await cfGraphQL<{ viewer: SecurityResult }>(token, query)
  return data.viewer.zones[0]?.firewallEventsAdaptiveGroups ?? []
}

// cache performance — uses 1d rollups with cachedRequests/cachedBytes
export async function fetchCacheStats(
  token: string,
  zoneId: string,
  start: string,
  end: string,
) {
  const query = `query {
    viewer {
      zones(filter: { zoneTag: "${zoneId}" }) {
        httpRequests1dGroups(
          limit: 100
          filter: { date_geq: "${start}", date_leq: "${end}" }
          orderBy: [date_ASC]
        ) {
          sum { requests cachedRequests bytes cachedBytes }
          dimensions { date }
        }
      }
    }
  }`

  interface CacheResult {
    zones: {
      httpRequests1dGroups: {
        sum: { requests: number; cachedRequests: number; bytes: number; cachedBytes: number }
        dimensions: { date: string }
      }[]
    }[]
  }

  const data = await cfGraphQL<{ viewer: CacheResult }>(token, query)
  return data.viewer.zones[0]?.httpRequests1dGroups ?? []
}
