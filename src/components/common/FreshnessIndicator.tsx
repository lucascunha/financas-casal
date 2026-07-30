import type { AccountWithMetrics } from '@/types'
import { formatDate } from '@/utils/formatters'

const STATUS_CONFIG = {
  fresh: { dot: '🟢', label: 'Atualizada', textClass: 'text-green-700' },
  warning: { dot: '🟡', label: 'Atenção', textClass: 'text-yellow-700' },
  stale: { dot: '🔴', label: 'Desatualizada', textClass: 'text-red-700' },
}

interface FreshnessIndicatorProps {
  account: AccountWithMetrics
}

export function FreshnessIndicator({ account }: FreshnessIndicatorProps) {
  const { dot, label, textClass } = STATUS_CONFIG[account.freshnessStatus]
  return (
    <span className={`text-xs ${textClass} flex items-center gap-1`}>
      <span>{dot}</span>
      <span>{label}</span>
      <span className="text-gray-400">· {formatDate(account.updatedAt)}</span>
    </span>
  )
}
