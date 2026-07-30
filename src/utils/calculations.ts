import type { Account, AccountWithMetrics, DashboardSummary } from '@/types'

// Todas as fórmulas financeiras da aplicação ficam aqui.
// Isso facilita testar e encontrar a lógica de negócio.

export function computeAccountMetrics(
  account: Account,
  cdiAnnualRate: number
): AccountWithMetrics {
  const annualRate = (cdiAnnualRate / 100) * (account.cdiPercentage / 100)
  const monthlyRate = Math.pow(1 + annualRate, 1 / 12) - 1
  const estimatedMonthlyIncome = account.balance * monthlyRate
  const estimatedAnnualIncome = account.balance * annualRate

  const daysSinceUpdate = daysBetween(new Date(account.updatedAt), new Date())
  const freshnessStatus =
    daysSinceUpdate <= 30
      ? 'fresh'
      : daysSinceUpdate <= 60
        ? 'warning'
        : 'stale'

  return {
    ...account,
    annualRate,
    monthlyRate,
    estimatedMonthlyIncome,
    estimatedAnnualIncome,
    freshnessStatus,
  }
}

export function computeDashboardSummary(
  accounts: AccountWithMetrics[]
): DashboardSummary {
  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0)
  const estimatedMonthlyIncome = accounts.reduce(
    (sum, a) => sum + a.estimatedMonthlyIncome,
    0
  )
  const estimatedAnnualIncome = accounts.reduce(
    (sum, a) => sum + a.estimatedAnnualIncome,
    0
  )

  // Média ponderada: soma(saldo × cdiPercentage) / totalBalance
  const weightedAverageCdi =
    totalBalance > 0
      ? accounts.reduce((sum, a) => sum + a.balance * a.cdiPercentage, 0) /
        totalBalance
      : 0

  // Taxa anual equivalente à média ponderada do CDI
  const weightedAnnualRate =
    totalBalance > 0
      ? accounts.reduce((sum, a) => sum + a.balance * a.annualRate, 0) /
        totalBalance
      : 0

  return {
    totalBalance,
    accountCount: accounts.length,
    weightedAverageCdi,
    weightedAnnualRate,
    estimatedMonthlyIncome,
    estimatedAnnualIncome,
  }
}

function daysBetween(from: Date, to: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24
  return Math.floor((to.getTime() - from.getTime()) / msPerDay)
}
