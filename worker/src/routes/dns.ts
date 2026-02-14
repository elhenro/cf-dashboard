import { Hono } from 'hono'
import type { Env } from '../types'
import { cfFetch } from '../lib/cf-client'
import { cached } from '../lib/cache'

const app = new Hono<Env>()

app.get('/:zoneId', async (c) => {
  const { CF_API_TOKEN, CACHE_KV } = c.env
  const zoneId = c.req.param('zoneId')

  const records = await cached(CACHE_KV, `dns:${zoneId}`, 300, async () => {
    const data = await cfFetch<{ result: unknown[] }>(`/zones/${zoneId}/dns_records?per_page=100`, CF_API_TOKEN)
    return data.result
  })

  return c.json(records)
})

export default app
