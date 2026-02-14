import { Hono } from 'hono'
import type { Env } from '../types'
import { cfFetch } from '../lib/cf-client'
import { cached } from '../lib/cache'

const app = new Hono<Env>()

app.get('/workers', async (c) => {
  const { CF_API_TOKEN, CF_ACCOUNT_ID, CACHE_KV } = c.env

  const workers = await cached(CACHE_KV, 'workers', 300, async () => {
    const data = await cfFetch<{ result: unknown[] }>(
      `/accounts/${CF_ACCOUNT_ID}/workers/scripts`,
      CF_API_TOKEN,
    )
    return data.result
  })

  return c.json(workers)
})

app.get('/pages', async (c) => {
  const { CF_API_TOKEN, CF_ACCOUNT_ID, CACHE_KV } = c.env

  const pages = await cached(CACHE_KV, 'pages', 300, async () => {
    const data = await cfFetch<{ result: unknown[] }>(
      `/accounts/${CF_ACCOUNT_ID}/pages/projects`,
      CF_API_TOKEN,
    )
    return data.result
  })

  return c.json(pages)
})

export default app
