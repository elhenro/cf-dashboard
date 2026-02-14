import { format, parseISO } from 'date-fns'
import { Box, Globe } from 'lucide-react'
import type { WorkerScript, PagesProject } from '@/lib/types'

export function WorkersList({ workers }: { workers: WorkerScript[] }) {
  return (
    <div className="bg-gray-900 rounded-lg border border-gray-800 p-4">
      <h3 className="text-sm font-medium text-gray-300 mb-4">Workers</h3>
      {!workers.length && <p className="text-xs text-gray-500">No workers found</p>}
      <div className="space-y-2">
        {workers.map((w) => (
          <div key={w.id} className="flex items-center gap-3 p-2 rounded bg-gray-800/50">
            <Box className="w-4 h-4 text-blue-400 shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-mono truncate">{w.id}</div>
              <div className="text-xs text-gray-500">
                modified {format(parseISO(w.modified_on), 'MMM d, yyyy HH:mm')}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function PagesList({ pages }: { pages: PagesProject[] }) {
  return (
    <div className="bg-gray-900 rounded-lg border border-gray-800 p-4">
      <h3 className="text-sm font-medium text-gray-300 mb-4">Pages Projects</h3>
      {!pages.length && <p className="text-xs text-gray-500">No pages projects found</p>}
      <div className="space-y-2">
        {pages.map((p) => (
          <div key={p.id} className="flex items-center gap-3 p-2 rounded bg-gray-800/50">
            <Globe className="w-4 h-4 text-green-400 shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-mono truncate">{p.name}</div>
              <div className="text-xs text-gray-500">
                {p.subdomain} · branch: {p.production_branch}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
