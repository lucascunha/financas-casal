import { useMemo } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { computeInvestmentMetrics, computeInstitutionMetrics } from '@/utils/calculations'
import type { InstitutionWithMetrics } from '@/types'

export function useFilteredInstitutions(): InstitutionWithMetrics[] {
  const institutions = useAppStore((s) => s.institutions)
  const investments = useAppStore((s) => s.investments)
  const settings = useAppStore((s) => s.settings)
  const filters = useAppStore((s) => s.filters)

  return useMemo(() => {
    const cdi = settings.cdiAnnualRate
    const search = filters.search.toLowerCase()

    return institutions
      .filter((inst) => {
        const matchesOwner = !filters.owner || inst.owner === filters.owner
        const matchesSearch =
          !search || inst.name.toLowerCase().includes(search)
        return matchesOwner && matchesSearch
      })
      .map((inst) => {
        const instInvestments = investments
          .filter((inv) => inv.institutionId === inst.id)
          .map((inv) => computeInvestmentMetrics(inv, cdi))
        return computeInstitutionMetrics(inst, instInvestments)
      })
  }, [institutions, investments, settings, filters])
}
