import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Função auxiliar do shadcn/ui — combina classes Tailwind sem conflitos
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
