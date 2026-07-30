import { useMemo } from 'react'
import { useFilteredAccounts } from './useFilteredAccounts'
import { computeDashboardSummary } from '@/utils/calculations'

export function useDashboardSummary() {
  const accounts = useFilteredAccounts()
  // accounts só muda de referência quando useFilteredAccounts recalcula,
  // o que só acontece quando accounts/settings/filters mudam no store.
  return useMemo(() => computeDashboardSummary(accounts), [accounts])
}
