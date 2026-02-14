export async function cached<T>(kv: KVNamespace, key: string, ttlSec: number, fn: () => Promise<T>): Promise<T> {
  const hit = await kv.get(key, 'json')
  if (hit) return hit as T
  const data = await fn()
  await kv.put(key, JSON.stringify(data), { expirationTtl: ttlSec })
  return data
}
