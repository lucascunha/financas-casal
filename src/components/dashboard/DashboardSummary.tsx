import { Wallet, CreditCard, TrendingUp, BarChart2, DollarSign, Calendar } from 'lucide-react'
import { SummaryCard } from './SummaryCard'
import { useDashboardSummary } from '@/hooks/useDashboardSummary'
import { formatCurrency, formatPercent, formatAnnualRate } from '@/utils/formatters'

export function DashboardSummaryCards() {
  const summary = useDashboardSummary()

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      <SummaryCard
        label="Patrimônio Total"
        value={formatCurrency(summary.totalBalance)}
        icon={<Wallet size={18} />}
        iconColor="bg-blue-50 text-blue-600"
        description={`${summary.accountCount} conta${summary.accountCount !== 1 ? 's' : ''}`}
      />
      <SummaryCard
        label="Rentabilidade Média"
        value={formatPercent(summary.weightedAverageCdi, '% do CDI')}
        icon={<TrendingUp size={18} />}
        iconColor="bg-purple-50 text-purple-600"
        description="Média ponderada pelo saldo"
      />
      <SummaryCard
        label="Taxa Anual Equivalente"
        value={formatAnnualRate(summary.weightedAnnualRate)}
        icon={<BarChart2 size={18} />}
        iconColor="bg-indigo-50 text-indigo-600"
        description="Baseado no CDI atual"
      />
      <SummaryCard
        label="Rendimento Mensal"
        value={formatCurrency(summary.estimatedMonthlyIncome)}
        icon={<DollarSign size={18} />}
        iconColor="bg-green-50 text-green-600"
        description="Estimativa para este mês"
      />
      <SummaryCard
        label="Rendimento Anual"
        value={formatCurrency(summary.estimatedAnnualIncome)}
        icon={<Calendar size={18} />}
        iconColor="bg-emerald-50 text-emerald-600"
        description="Estimativa para 12 meses"
      />
      <SummaryCard
        label="Total de Contas"
        value={String(summary.accountCount)}
        icon={<CreditCard size={18} />}
        iconColor="bg-orange-50 text-orange-600"
        description="Contas cadastradas"
      />
    </div>
  )
}
