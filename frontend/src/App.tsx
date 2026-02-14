import { Routes, Route } from 'react-router-dom'
import { Shell } from '@/components/layout/shell'
import { OverviewPage } from '@/pages/overview'
import { ZoneDetailPage } from '@/pages/zone-detail'
import { DeploymentsPage } from '@/pages/deployments'

export default function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<OverviewPage />} />
        <Route path="/zone/:zoneId" element={<ZoneDetailPage />} />
        <Route path="/deployments" element={<DeploymentsPage />} />
      </Routes>
    </Shell>
  )
}
