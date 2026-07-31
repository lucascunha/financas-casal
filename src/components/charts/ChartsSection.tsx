import { Card } from '@/components/common/Card'
import { DistributionPieChart } from './DistributionPieChart'
import { BalanceByInstitutionChart } from './BalanceByInstitutionChart'
import { useFilteredInstitutions } from '@/hooks/useFilteredInstitutions'

export function ChartsSection() {
  const institutions = useFilteredInstitutions()

  const byInstitution = institutions
    .map((i) => ({ name: i.name, value: i.totalBalance }))
    .sort((a, b) => b.value - a.value)

  const byOwnerMap = new Map<string, number>()
  for (const inst of institutions) {
    byOwnerMap.set(inst.owner, (byOwnerMap.get(inst.owner) ?? 0) + inst.totalBalance)
  }
  const byOwner = Array.from(byOwnerMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
      <Card>
        <DistributionPieChart data={byInstitution} title="Por Instituição" />
      </Card>
      <Card>
        <DistributionPieChart data={byOwner} title="Por Titular" />
      </Card>
      <Card>
        <BalanceByInstitutionChart data={byInstitution} />
      </Card>
    </div>
  )
}
