import { Loader2 } from 'lucide-react'
import { useWorkers, usePages } from '@/hooks/use-analytics'
import { WorkersList, PagesList } from '@/components/deployments/deployment-list'

export function DeploymentsPage() {
  const { data: workers, isLoading: wLoading } = useWorkers()
  const { data: pages, isLoading: pLoading } = usePages()

  const loading = wLoading || pLoading

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Deployments</h1>

      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-5 h-5 animate-spin text-gray-500" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {workers && <WorkersList workers={workers} />}
        {pages && <PagesList pages={pages} />}
      </div>
    </div>
  )
}
