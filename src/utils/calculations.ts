import type {
  Institution,
  Investment,
  InvestmentWithMetrics,
  InstitutionWithMetrics,
  DashboardSummary,
} from '@/types'

export function computeInvestmentMetrics(
  investment: Investment,
  cdiAnnualRate: number
): InvestmentWithMetrics {
  const annualRate = (cdiAnnualRate / 100) * (investment.cdiPercentage / 100)
  const monthlyRate = Math.pow(1 + annualRate, 1 / 12) - 1
  const estimatedMonthlyIncome = investment.balance * monthlyRate
  const estimatedAnnualIncome = investment.balance * annualRate
  const freshnessStatus = computeFreshness(investment.updatedAt)

  return {
    ...investment,
    annualRate,
    monthlyRate,
    estimatedMonthlyIncome,
    estimatedAnnualIncome,
    freshnessStatus,
  }
}

export function computeInstitutionMetrics(
  institution: Institution,
  investments: InvestmentWithMetrics[]
): InstitutionWithMetrics {
  const totalBalance = investments.reduce((sum, inv) => sum + inv.balance, 0)

  const weightedAverageCdi =
    totalBalance > 0
      ? investments.reduce((sum, inv) => sum + inv.balance * inv.cdiPercentage, 0) / totalBalance
      : 0

  const weightedAnnualRate =
    totalBalance > 0
      ? investments.reduce((sum, inv) => sum + inv.balance * inv.annualRate, 0) / totalBalance
      : 0

  const estimatedMonthlyIncome = investments.reduce(
    (sum, inv) => sum + inv.estimatedMonthlyIncome,
    0
  )
  const estimatedAnnualIncome = investments.reduce(
    (sum, inv) => sum + inv.estimatedAnnualIncome,
    0
  )

  // A data mais recente entre as aplicações
  const lastUpdatedAt =
    investments.length > 0
      ? investments.reduce((latest, inv) =>
          inv.updatedAt > latest ? inv.updatedAt : latest,
          investments[0].updatedAt
        )
      : institution.createdAt

  // Status da instituição = o pior status entre as aplicações
  const freshnessStatus = investments.some((inv) => inv.freshnessStatus === 'stale')
    ? 'stale'
    : investments.some((inv) => inv.freshnessStatus === 'warning')
      ? 'warning'
      : 'fresh'

  return {
    ...institution,
    investments,
    totalBalance,
    weightedAverageCdi,
    weightedAnnualRate,
    estimatedMonthlyIncome,
    estimatedAnnualIncome,
    lastUpdatedAt,
    freshnessStatus,
  }
}

export function computeDashboardSummary(
  institutions: InstitutionWithMetrics[]
): DashboardSummary {
  const allInvestments = institutions.flatMap((i) => i.investments)
  const totalBalance = institutions.reduce((sum, i) => sum + i.totalBalance, 0)

  const weightedAverageCdi =
    totalBalance > 0
      ? allInvestments.reduce((sum, inv) => sum + inv.balance * inv.cdiPercentage, 0) / totalBalance
      : 0

  const weightedAnnualRate =
    totalBalance > 0
      ? allInvestments.reduce((sum, inv) => sum + inv.balance * inv.annualRate, 0) / totalBalance
      : 0

  return {
    totalBalance,
    institutionCount: institutions.length,
    investmentCount: allInvestments.length,
    weightedAverageCdi,
    weightedAnnualRate,
    estimatedMonthlyIncome: allInvestments.reduce(
      (sum, inv) => sum + inv.estimatedMonthlyIncome,
      0
    ),
    estimatedAnnualIncome: allInvestments.reduce(
      (sum, inv) => sum + inv.estimatedAnnualIncome,
      0
    ),
  }
}

function computeFreshness(
  updatedAt: string
): 'fresh' | 'warning' | 'stale' {
  const days = daysBetween(new Date(updatedAt), new Date())
  return days <= 30 ? 'fresh' : days <= 60 ? 'warning' : 'stale'
}

function daysBetween(from: Date, to: Date): number {
  return Math.floor((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24))
}
