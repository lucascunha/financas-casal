import { useMemo } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { computeAccountMetrics } from '@/utils/calculations'

// useMemo garante que o array só é recriado quando accounts, settings ou filters
// mudarem de fato — evita o loop infinito de comparação de referência no Zustand.
export function useFilteredAccounts() {
  const accounts = useAppStore((s) => s.accounts)
  const settings = useAppStore((s) => s.settings)
  const filters = useAppStore((s) => s.filters)

  return useMemo(() => {
    const cdi = settings.cdiAnnualRate
    return accounts
      .filter((a) => {
        const search = filters.search.toLowerCase()
        const matchesSearch =
          !search ||
          a.institution.toLowerCase().includes(search) ||
          a.accountName.toLowerCase().includes(search)
        const matchesOwner = !filters.owner || a.owner === filters.owner
        const matchesInstitution =
          !filters.institution || a.institution === filters.institution
        const matchesType =
          !filters.accountType || a.accountType === filters.accountType
        return matchesSearch && matchesOwner && matchesInstitution && matchesType
      })
      .map((a) => computeAccountMetrics(a, cdi))
  }, [accounts, settings, filters])
}
