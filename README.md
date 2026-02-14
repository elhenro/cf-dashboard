# cf-dashboard

quick self-deployable cloudflare dashboardmonitoring

monitoring for zones, analytics, DNS, security, cache and workers/pages deployments

![overview](screenshots/overview.png)
![deployments](screenshots/deployments.png)

## stack

- **frontend**: React, Vite, Tailwind, Recharts
- **backend**: Cloudflare Worker (Hono), KV cache
- **auth**: Cloudflare Access (Zero Trust)

## prerequisites

you need a cloudflare account with:

1. **at least one zone** (domain) added to your account
2. **a CF Pages project** — create one in the dashboard or via `wrangler pages project create cf-dashboard`
3. **a KV namespace** for caching:

   ```bash
   wrangler kv namespace create CACHE_KV
   wrangler kv namespace create CACHE_KV --preview
   ```

   note the IDs from the output — you'll need them for `wrangler.toml`

4. **an API token** at https://dash.cloudflare.com/profile/api-tokens with these permissions:

   - Zone — Zone — Read
   - Zone — Analytics — Read
   - Zone — DNS — Read
   - Account — Workers Scripts — Read
   - Account — Cloudflare Pages — Read

5. **Cloudflare Access (Zero Trust)** to protect the dashboard:
   - go to https://one.dash.cloudflare.com — set up a team domain if you haven't
   - create a self-hosted application for your dashboard domain
   - set an access policy (e.g. email allow-list)
   - note the **Application Audience (AUD)** tag and your **team domain** (e.g. `your-team.cloudflareaccess.com`)

## setup

```bash
pnpm install

cp worker/wrangler.toml.example worker/wrangler.toml
```

fill in `wrangler.toml` with your values:

- `routes` — your domain and zone ID
- `CF_ACCESS_TEAM_DOMAIN` — your Zero Trust team domain
- `CF_ACCESS_AUD` — your Access application audience tag
- `kv_namespaces` — your KV namespace IDs from step 3

then set the worker secrets:

```bash
cd worker
wrangler secret put CF_API_TOKEN    # paste your API token
wrangler secret put CF_ACCOUNT_ID   # your cloudflare account ID
```

you can find your account ID in the cloudflare dashboard URL: `dash.cloudflare.com/<account-id>/...`

## dev

```bash
pnpm dev:worker      # localhost:8787
pnpm dev:frontend    # localhost:5173
```

auth is skipped on localhost, so no Access setup needed for local dev.

## deploy

```bash
cd worker && pnpm wrangler deploy
cd frontend && pnpm build && pnpm wrangler pages deploy dist
```

point a custom domain to your Pages project and add a workers route for `/api/*` on the same domain — this keeps frontend and API same-origin.

## security

this dashboard exposes zone analytics, DNS records, security events and deployment info for your entire account. **do not deploy it without Cloudflare Access in front of it.**

the worker validates CF Access JWTs on every API request — without a valid token, all endpoints return 401. auth is only skipped on `localhost` for local dev.

make sure to:
- set a strict access policy (email allow-list or identity provider)
- scope the API token to read-only permissions (see prerequisites)
- never commit `wrangler.toml` — it contains your account-specific IDs
