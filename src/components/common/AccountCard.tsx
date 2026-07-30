import { Pencil, RefreshCw, Trash2 } from 'lucide-react'
import { Card } from './Card'
import { Badge } from './Badge'
import { Button } from './Button'
import { FreshnessIndicator } from './FreshnessIndicator'
import { formatCurrency, formatAnnualRate, formatPercent } from '@/utils/formatters'
import type { AccountWithMetrics } from '@/types'

interface AccountCardProps {
  account: AccountWithMetrics
  onEdit: () => void
  onUpdateBalance: () => void
  onDelete: () => void
}

export function AccountCard({
  account,
  onEdit,
  onUpdateBalance,
  onDelete,
}: AccountCardProps) {
  return (
    <Card className="flex flex-col gap-4">
      {/* Cabeçalho */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-gray-900">{account.accountName}</p>
          <p className="text-sm text-gray-500">{account.institution}</p>
        </div>
        <Badge color="blue">{account.accountType}</Badge>
      </div>

      {/* Saldo */}
      <div>
        <p className="text-2xl font-bold text-gray-900">
          {formatCurrency(account.balance)}
        </p>
        <p className="text-xs text-gray-500 mt-0.5">Titular: {account.owner}</p>
        {account.objective && (
          <p className="text-xs text-gray-400">Objetivo: {account.objective}</p>
        )}
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="bg-gray-50 rounded-lg p-2">
          <p className="text-xs text-gray-500">% do CDI</p>
          <p className="font-semibold text-gray-800">
            {formatPercent(account.cdiPercentage, '% CDI')}
          </p>
        </div>
        <div className="bg-gray-50 rounded-lg p-2">
          <p className="text-xs text-gray-500">Taxa anual</p>
          <p className="font-semibold text-gray-800">
            {formatAnnualRate(account.annualRate)}
          </p>
        </div>
        <div className="bg-green-50 rounded-lg p-2">
          <p className="text-xs text-gray-500">Rend. mensal</p>
          <p className="font-semibold text-green-700">
            {formatCurrency(account.estimatedMonthlyIncome)}
          </p>
        </div>
        <div className="bg-green-50 rounded-lg p-2">
          <p className="text-xs text-gray-500">Rend. anual</p>
          <p className="font-semibold text-green-700">
            {formatCurrency(account.estimatedAnnualIncome)}
          </p>
        </div>
      </div>

      {/* Status de atualização */}
      <FreshnessIndicator account={account} />

      {/* Ações */}
      <div className="flex gap-2 pt-1 border-t border-gray-50">
        <Button
          variant="ghost"
          size="sm"
          onClick={onUpdateBalance}
          className="flex-1 justify-center"
        >
          <RefreshCw size={14} />
          Atualizar Saldo
        </Button>
        <Button variant="ghost" size="sm" onClick={onEdit}>
          <Pencil size={14} />
        </Button>
        <Button variant="ghost" size="sm" onClick={onDelete}>
          <Trash2 size={14} className="text-red-400" />
        </Button>
      </div>
    </Card>
  )
}
