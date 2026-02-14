import { Hono } from 'hono'
import type { Env } from '../types'
import { cfFetch } from '../lib/cf-client'
import { cached } from '../lib/cache'
import { fetchAllZoneAnalytics } from '../lib/graphql'

const app = new Hono<Env>()

function rangeToDates(range: string): { start: string; end: string } {
  const days = parseInt(range) || 30
  const end = new Date()
  const start = new Date(end)
  start.setDate(start.getDate() - days)
  // httpRequests1dGroups uses date-only filters
  return {
    start: start.toISOString().split('T')[0],
    end: end.toISOString().split('T')[0],
  }
}

interface CfZone {
  id: string
  name: string
}

app.get('/overview', async (c) => {
  const { CF_API_TOKEN, CACHE_KV } = c.env
  const range = c.req.query('range') || '30d'
  const { start, end } = rangeToDates(range)

  const data = await cached(CACHE_KV, `analytics:${range}`, 300, async () => {
    // fetch zone list first
    const zonesRes = await cfFetch<{ result: CfZone[] }>('/zones?per_page=50', CF_API_TOKEN)
    const zones = zonesRes.result.map((z) => ({ id: z.id, name: z.name }))

    // fetch analytics for all zones in batched graphql queries
    const zoneAnalytics = await fetchAllZoneAnalytics(CF_API_TOKEN, zones, start, end)

    // collect unique dates
    const dateSet = new Set<string>()
    for (const z of zoneAnalytics) {
      for (const d of z.daily) dateSet.add(d.date)
    }
    const dates = [...dateSet].sort()

    return { dates, zones: zoneAnalytics }
  })

  return c.json(data)
})

export default app
