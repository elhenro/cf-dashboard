export interface Zone {
  id: string
  name: string
  status: string
  plan: string
}

export interface DailyStats {
  date: string
  requests: number
  visitors: number
  bytes: number
  cachedRequests: number
  cachedBytes: number
}

export interface ZoneAnalytics {
  id: string
  name: string
  daily: DailyStats[]
}

export interface AnalyticsOverview {
  dates: string[]
  zones: ZoneAnalytics[]
}

export interface SecurityEvent {
  count: number
  dimensions: { datetimeHour: string; action: string }
}

export interface CacheStat {
  sum: { requests: number; cachedRequests: number; bytes: number; cachedBytes: number }
  dimensions: { date: string }
}

export interface DnsRecord {
  id: string
  type: string
  name: string
  content: string
  ttl: number
  proxied: boolean
}

export interface WorkerScript {
  id: string
  etag: string
  created_on: string
  modified_on: string
}

export interface PagesProject {
  id: string
  name: string
  subdomain: string
  production_branch: string
  created_on: string
}
