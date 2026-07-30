import { Card } from '@/components/common/Card'
import { DistributionPieChart } from './DistributionPieChart'
import { BalanceByInstitutionChart } from './BalanceByInstitutionChart'
import { useFilteredAccounts } from '@/hooks/useFilteredAccounts'

function groupByKey(
  accounts: { institution: string; owner: string; balance: number }[],
  key: 'institution' | 'owner'
) {
  const map = new Map<string, number>()
  for (const a of accounts) {
    map.set(a[key], (map.get(a[key]) ?? 0) + a.balance)
  }
  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
}

export function ChartsSection() {
  const accounts = useFilteredAccounts()

  const byInstitution = groupByKey(accounts, 'institution')
  const byOwner = groupByKey(accounts, 'owner')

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
