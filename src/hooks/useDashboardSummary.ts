import { useMemo } from 'react'
import { useFilteredInstitutions } from './useFilteredInstitutions'
import { computeDashboardSummary } from '@/utils/calculations'

export function useDashboardSummary() {
  const institutions = useFilteredInstitutions()
  return useMemo(() => computeDashboardSummary(institutions), [institutions])
}
