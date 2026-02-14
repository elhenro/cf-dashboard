import { Hono } from 'hono'
import { cors } from 'hono/cors'
import type { Env } from './types'
import { accessAuth } from './lib/access-auth'
import zones from './routes/zones'
import analytics from './routes/analytics'
import security from './routes/security'
import cache from './routes/cache'
import dns from './routes/dns'
import deployments from './routes/deployments'

const app = new Hono<Env>()

// cors only for local dev, production is same-origin
app.use('/api/*', cors({ origin: 'http://localhost:5173' }))

// validate CF Access JWT on all API routes
app.use('/api/*', accessAuth)

app.route('/api/zones', zones)
app.route('/api/analytics', analytics)
app.route('/api/security', security)
app.route('/api/cache', cache)
app.route('/api/dns', dns)
app.route('/api/deployments', deployments)

app.get('/api/health', (c) => c.json({ ok: true }))

export default app
