import type { ShipmentStatus } from '../../types'

const statusClasses: Record<ShipmentStatus, string> = {
  PENDING: 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/25',
  IN_TRANSIT: 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/25',
  DELIVERED: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/25',
  CANCELLED: 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/25',
}

export function StatusBadge({ status }: { status: ShipmentStatus }) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusClasses[status]}`}>
      {status.replace('_', ' ')}
    </span>
  )
}
