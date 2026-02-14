import { Link, useLocation } from 'react-router-dom'
import { BarChart3, Globe, Layers, Shield } from 'lucide-react'
import { cn } from '@/lib/cn'

const nav = [
  { to: '/', label: 'Overview', icon: BarChart3 },
  { to: '/deployments', label: 'Deployments', icon: Layers },
]

export function Shell({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation()

  return (
    <div className="min-h-screen flex">
      <aside className="w-56 border-r border-gray-800 bg-gray-900/50 p-4 flex flex-col gap-1">
        <div className="flex items-center gap-2 px-3 py-2 mb-4">
          <Shield className="w-5 h-5 text-orange-400" />
          <span className="font-semibold text-sm tracking-tight">CF Dashboard</span>
        </div>
        {nav.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors',
              pathname === n.to
                ? 'bg-gray-800 text-white'
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50',
            )}
          >
            <n.icon className="w-4 h-4" />
            {n.label}
          </Link>
        ))}
      </aside>
      <main className="flex-1 p-6 overflow-auto">{children}</main>
    </div>
  )
}
