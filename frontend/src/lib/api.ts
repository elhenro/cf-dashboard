export async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(path)
  if (!res.ok) throw new Error(`api ${res.status}: ${await res.text()}`)
  return res.json() as Promise<T>
}
