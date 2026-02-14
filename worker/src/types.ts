import type { Hono } from 'hono'

export type Env = {
  Bindings: {
    CF_API_TOKEN: string
    CF_ACCOUNT_ID: string
    CACHE_KV: KVNamespace
    CF_ACCESS_TEAM_DOMAIN: string
    CF_ACCESS_AUD: string
  }
}

export type App = Hono<Env>
