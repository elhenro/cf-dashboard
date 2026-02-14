import { Shield, ShieldOff } from 'lucide-react'
import type { DnsRecord } from '@/lib/types'

export function DnsTable({ records }: { records: DnsRecord[] }) {
  return (
    <div className="bg-gray-900 rounded-lg border border-gray-800 p-4">
      <h3 className="text-sm font-medium text-gray-300 mb-4">DNS Records</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-gray-500 border-b border-gray-800">
              <th className="text-left py-2 pr-4">Type</th>
              <th className="text-left py-2 pr-4">Name</th>
              <th className="text-left py-2 pr-4">Content</th>
              <th className="text-left py-2 pr-4">TTL</th>
              <th className="text-left py-2">Proxy</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id} className="border-b border-gray-800/50 text-gray-300">
                <td className="py-2 pr-4">
                  <span className="bg-gray-800 px-1.5 py-0.5 rounded text-[10px] font-mono">
                    {r.type}
                  </span>
                </td>
                <td className="py-2 pr-4 font-mono truncate max-w-[200px]">{r.name}</td>
                <td className="py-2 pr-4 font-mono truncate max-w-[300px] text-gray-400">
                  {r.content}
                </td>
                <td className="py-2 pr-4 text-gray-500">
                  {r.ttl === 1 ? 'Auto' : `${r.ttl}s`}
                </td>
                <td className="py-2">
                  {r.proxied ? (
                    <Shield className="w-3.5 h-3.5 text-orange-400" />
                  ) : (
                    <ShieldOff className="w-3.5 h-3.5 text-gray-600" />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
