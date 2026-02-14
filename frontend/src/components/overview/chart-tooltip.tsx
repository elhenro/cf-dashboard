import type { TooltipProps } from 'recharts'
import { format, parseISO } from 'date-fns'

function formatNum(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

export function ChartTooltip({ active, payload, label, activeZone }: TooltipProps<number, string> & { activeZone?: string | null }) {
  if (!active || !payload?.length) return null

  // sort by value descending, filter out zero
  const items = payload
    .filter((p) => (p.value ?? 0) > 0)
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0))

  const filtered = activeZone ? items.filter((p) => p.dataKey === activeZone) : items
  if (!filtered.length) return null

  const total = items.reduce((sum, p) => sum + (p.value ?? 0), 0)

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 shadow-lg max-h-80 overflow-y-auto">
      <div className="text-xs text-gray-400 mb-2">
        {format(parseISO(label as string), 'MMM d, yyyy')}
      </div>
      {!activeZone && (
        <div className="text-xs font-medium text-gray-200 mb-1.5 border-b border-gray-700 pb-1.5">
          Total: {formatNum(total)}
        </div>
      )}
      <div className="space-y-0.5">
        {filtered.map((entry) => (
          <div key={entry.dataKey} className="flex items-center gap-2 text-xs">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-gray-300 truncate min-w-0">{entry.dataKey}</span>
            <span className="text-gray-400 ml-auto tabular-nums">{formatNum(entry.value ?? 0)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
