import type { ReactNode } from 'react'
import { Card } from '@/components/common/Card'
import { cn } from '@/lib/utils'

interface SummaryCardProps {
  label: string
  value: string
  icon: ReactNode
  iconColor?: string
  description?: string
}

export function SummaryCard({
  label,
  value,
  icon,
  iconColor = 'bg-blue-50 text-blue-600',
  description,
}: SummaryCardProps) {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-500">{label}</span>
        <span className={cn('p-2 rounded-xl', iconColor)}>{icon}</span>
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900 leading-tight">{value}</p>
        {description && (
          <p className="text-xs text-gray-500 mt-0.5">{description}</p>
        )}
      </div>
    </Card>
  )
}
