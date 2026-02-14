const CF_BASE = 'https://api.cloudflare.com/client/v4'

export async function cfFetch<T = unknown>(path: string, token: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${CF_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  })
  if (res.status === 429) throw new Error('rate-limited')
  if (!res.ok) throw new Error(`cf ${res.status}: ${await res.text()}`)
  return res.json() as Promise<T>
}

export async function cfGraphQL<T = unknown>(token: string, query: string, variables?: Record<string, unknown>): Promise<T> {
  const res = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, variables }),
  })
  if (res.status === 429) throw new Error('rate-limited')
  if (!res.ok) throw new Error(`cf graphql ${res.status}: ${await res.text()}`)
  const json = await res.json() as { data: T; errors?: { message: string }[] }
  if (json.errors?.length) throw new Error(`graphql: ${json.errors.map(e => e.message).join(', ')}`)
  return json.data
}
