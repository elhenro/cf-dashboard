import { Hono } from 'hono'
import type { Env } from '../types'
import { cached } from '../lib/cache'
import { fetchCacheStats } from '../lib/graphql'

const app = new Hono<Env>()

app.get('/:zoneId', async (c) => {
  const { CF_API_TOKEN, CACHE_KV } = c.env
  const zoneId = c.req.param('zoneId')
  const range = c.req.query('range') || '7d'
  const days = parseInt(range) || 7

  const end = new Date()
  const start = new Date(end)
  start.setDate(start.getDate() - days)

  const data = await cached(CACHE_KV, `cache:${zoneId}:${range}`, 300, () =>
    fetchCacheStats(CF_API_TOKEN, zoneId, start.toISOString().split('T')[0], end.toISOString().split('T')[0]),
  )

  return c.json(data)
})

export default app
