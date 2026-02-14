// distinct colors for zone stacking
const PALETTE = [
  '#f97316', '#3b82f6', '#22c55e', '#a855f7', '#ef4444',
  '#06b6d4', '#eab308', '#ec4899', '#14b8a6', '#f43f5e',
  '#8b5cf6', '#84cc16', '#0ea5e9', '#d946ef', '#f59e0b',
  '#10b981', '#6366f1', '#e11d48', '#0891b2', '#a3e635',
  '#7c3aed', '#fb923c', '#2dd4bf', '#c084fc', '#fbbf24',
  '#34d399',
]

export function zoneColor(index: number): string {
  return PALETTE[index % PALETTE.length]
}
