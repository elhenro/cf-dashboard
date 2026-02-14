import { Hono } from 'hono'
import type { Env } from '../types'
import { cfFetch } from '../lib/cf-client'
import { cached } from '../lib/cache'

const app = new Hono<Env>()

interface CfZone {
  id: string
  name: string
  status: string
  plan: { name: string }
}

app.get('/', async (c) => {
  const { CF_API_TOKEN, CACHE_KV } = c.env
  const zones = await cached(CACHE_KV, 'zones', 300, async () => {
    const data = await cfFetch<{ result: CfZone[] }>('/zones?per_page=50', CF_API_TOKEN)
    return data.result.map((z) => ({
      id: z.id,
      name: z.name,
      status: z.status,
      plan: z.plan.name,
    }))
  })
  return c.json(zones)
})

export default app
