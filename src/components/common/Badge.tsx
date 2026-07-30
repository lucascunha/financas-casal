import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

type Color = 'green' | 'yellow' | 'red' | 'blue' | 'gray'

interface BadgeProps {
  color?: Color
  children: ReactNode
  className?: string
}

const colorClasses: Record<Color, string> = {
  green: 'bg-green-100 text-green-800',
  yellow: 'bg-yellow-100 text-yellow-800',
  red: 'bg-red-100 text-red-800',
  blue: 'bg-blue-100 text-blue-800',
  gray: 'bg-gray-100 text-gray-700',
}

export function Badge({ color = 'gray', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium',
        colorClasses[color],
        className
      )}
    >
      {children}
    </span>
  )
}
