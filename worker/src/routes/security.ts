import { Hono } from 'hono'
import type { Env } from '../types'
import { cached } from '../lib/cache'
import { fetchSecurityEvents } from '../lib/graphql'

const app = new Hono<Env>()

app.get('/:zoneId', async (c) => {
  const { CF_API_TOKEN, CACHE_KV } = c.env
  const zoneId = c.req.param('zoneId')
  const range = c.req.query('range') || '24h'
  const hours = parseInt(range) || 24

  const end = new Date()
  const start = new Date(end)
  start.setHours(start.getHours() - hours)

  const data = await cached(CACHE_KV, `security:${zoneId}:${range}`, 300, () =>
    fetchSecurityEvents(CF_API_TOKEN, zoneId, start.toISOString(), end.toISOString()),
  )

  return c.json(data)
})

export default app
