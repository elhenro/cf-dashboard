import type { Context, Next } from 'hono'
import type { Env } from '../types'

interface JWK {
  kty: string
  n: string
  e: string
  kid: string
  alg: string
}

let cachedKeys: CryptoKey[] | null = null
let keysFetchedAt = 0
let cachedCertsUrl = ''

async function getPublicKeys(certsUrl: string): Promise<CryptoKey[]> {
  // cache keys for 1 hour, invalidate if url changes
  if (cachedKeys && cachedCertsUrl === certsUrl && Date.now() - keysFetchedAt < 3600_000) return cachedKeys

  const res = await fetch(certsUrl)
  const { keys } = (await res.json()) as { keys: JWK[] }

  cachedKeys = await Promise.all(
    keys
      .filter((k) => k.kty === 'RSA')
      .map((k) =>
        crypto.subtle.importKey(
          'jwk',
          k,
          { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
          false,
          ['verify'],
        ),
      ),
  )
  cachedCertsUrl = certsUrl
  keysFetchedAt = Date.now()
  return cachedKeys
}

function base64UrlDecode(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '=='.slice(0, (4 - (str.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

async function verifyJwt(token: string, aud: string, certsUrl: string): Promise<boolean> {
  const parts = token.split('.')
  if (parts.length !== 3) return false

  const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[1])))
  const signature = base64UrlDecode(parts[2])

  // check audience and expiry
  const tokenAud = Array.isArray(payload.aud) ? payload.aud : [payload.aud]
  if (!tokenAud.includes(aud)) return false
  if (payload.exp && payload.exp < Date.now() / 1000) return false

  const data = new TextEncoder().encode(`${parts[0]}.${parts[1]}`)
  const keys = await getPublicKeys(certsUrl)

  for (const key of keys) {
    try {
      const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, signature, data)
      if (valid) return true
    } catch {
      // try next key
    }
  }
  return false
}

function getCookie(cookieHeader: string, name: string): string | null {
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`))
  return match ? match[1] : null
}

export async function accessAuth(c: Context<Env>, next: Next) {
  // skip auth in local dev
  const url = new URL(c.req.url)
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
    return next()
  }

  const { CF_ACCESS_TEAM_DOMAIN, CF_ACCESS_AUD } = c.env
  const certsUrl = `https://${CF_ACCESS_TEAM_DOMAIN}/cdn-cgi/access/certs`

  const cookie = c.req.header('cookie') ?? ''
  const token =
    c.req.header('cf-access-jwt-assertion') ??
    getCookie(cookie, 'CF_Authorization')

  if (!token) {
    return c.text('unauthorized', 401)
  }

  const valid = await verifyJwt(token, CF_ACCESS_AUD, certsUrl)
  if (!valid) {
    return c.text('unauthorized', 401)
  }

  return next()
}
