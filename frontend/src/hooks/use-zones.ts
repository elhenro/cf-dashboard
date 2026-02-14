import useSWR from 'swr'
import { apiFetch } from '@/lib/api'
import type { Zone } from '@/lib/types'

export function useZones() {
  return useSWR('zones', () => apiFetch<Zone[]>('/api/zones'), {
    refreshInterval: 60_000,
  })
}
