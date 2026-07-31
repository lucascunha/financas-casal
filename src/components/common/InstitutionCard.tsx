import { useState } from 'react'
import { ChevronDown, ChevronUp, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'
import { Card } from './Card'
import { Badge } from './Badge'
import { Button } from './Button'
import { formatCurrency, formatPercent, formatAnnualRate, formatDate } from '@/utils/formatters'
import type { InstitutionWithMetrics, InvestmentWithMetrics } from '@/types'

const FRESHNESS_CONFIG = {
  fresh: { dot: '🟢', label: 'Atualizada', textClass: 'text-green-700' },
  warning: { dot: '🟡', label: 'Atenção', textClass: 'text-yellow-700' },
  stale: { dot: '🔴', label: 'Desatualizada', textClass: 'text-red-700' },
}

interface InstitutionCardProps {
  institution: InstitutionWithMetrics
  onEditInstitution: () => void
  onDeleteInstitution: () => void
  onAddInvestment: () => void
  onEditInvestment: (investment: InvestmentWithMetrics) => void
  onDeleteInvestment: (investment: InvestmentWithMetrics) => void
  onUpdateBalance: (investment: InvestmentWithMetrics) => void
}

export function InstitutionCard({
  institution,
  onEditInstitution,
  onDeleteInstitution,
  onAddInvestment,
  onEditInvestment,
  onDeleteInvestment,
  onUpdateBalance,
}: InstitutionCardProps) {
  const [expanded, setExpanded] = useState(false)
  const { dot, label, textClass } = FRESHNESS_CONFIG[institution.freshnessStatus]

  return (
    <Card className="flex flex-col gap-0 p-0 overflow-hidden">
      {/* Cabeçalho da Instituição */}
      <div className="p-4 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-semibold text-gray-900 text-base">{institution.name}</p>
            <p className="text-xs text-gray-500">Titular: {institution.owner}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onEditInstitution}>
              <Pencil size={14} />
            </Button>
            <Button variant="ghost" size="sm" onClick={onDeleteInstitution}>
              <Trash2 size={14} className="text-red-400" />
            </Button>
          </div>
        </div>

        {/* Saldo total */}
        <div>
          <p className="text-2xl font-bold text-gray-900">
            {formatCurrency(institution.totalBalance)}
          </p>
          <span className={`text-xs ${textClass} flex items-center gap-1 mt-0.5`}>
            <span>{dot}</span>
            <span>{label}</span>
            <span className="text-gray-400">· {formatDate(institution.lastUpdatedAt)}</span>
          </span>
        </div>

        {/* Métricas resumidas */}
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="bg-gray-50 rounded-lg p-2">
            <p className="text-xs text-gray-500">% do CDI (média)</p>
            <p className="font-semibold text-gray-800">
              {formatPercent(institution.weightedAverageCdi, '% CDI')}
            </p>
          </div>
          <div className="bg-gray-50 rounded-lg p-2">
            <p className="text-xs text-gray-500">Taxa anual</p>
            <p className="font-semibold text-gray-800">
              {formatAnnualRate(institution.weightedAnnualRate)}
            </p>
          </div>
          <div className="bg-green-50 rounded-lg p-2">
            <p className="text-xs text-gray-500">Rend. mensal</p>
            <p className="font-semibold text-green-700">
              {formatCurrency(institution.estimatedMonthlyIncome)}
            </p>
          </div>
          <div className="bg-green-50 rounded-lg p-2">
            <p className="text-xs text-gray-500">Rend. anual</p>
            <p className="font-semibold text-green-700">
              {formatCurrency(institution.estimatedAnnualIncome)}
            </p>
          </div>
        </div>

        {/* Ações */}
        <div className="flex gap-2 pt-1 border-t border-gray-50">
          <Button
            variant="ghost"
            size="sm"
            onClick={onAddInvestment}
            className="flex-1 justify-center"
          >
            <Plus size={14} />
            Nova Aplicação
          </Button>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors px-2"
          >
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            {institution.investments.length} aplicaç{institution.investments.length !== 1 ? 'ões' : 'ão'}
          </button>
        </div>
      </div>

      {/* Lista de aplicações (expansível) */}
      {expanded && (
        <div className="border-t border-gray-100 bg-gray-50 divide-y divide-gray-100">
          {institution.investments.map((inv) => (
            <InvestmentRow
              key={inv.id}
              investment={inv}
              onEdit={() => onEditInvestment(inv)}
              onDelete={() => onDeleteInvestment(inv)}
              onUpdateBalance={() => onUpdateBalance(inv)}
            />
          ))}
        </div>
      )}
    </Card>
  )
}

interface InvestmentRowProps {
  investment: InvestmentWithMetrics
  onEdit: () => void
  onDelete: () => void
  onUpdateBalance: () => void
}

function InvestmentRow({ investment, onEdit, onDelete, onUpdateBalance }: InvestmentRowProps) {
  const { dot } = FRESHNESS_CONFIG[investment.freshnessStatus]

  return (
    <div className="px-4 py-3 flex flex-col gap-1.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm text-gray-800 truncate">
              {investment.name}
            </span>
            <Badge color="blue">{investment.investmentType}</Badge>
            {investment.objective && (
              <Badge color="gray">{investment.objective}</Badge>
            )}
          </div>
          <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
            <span>{dot} {formatDate(investment.updatedAt)}</span>
            <span>{formatPercent(investment.cdiPercentage, '% CDI')}</span>
            <span className="text-green-600 font-medium">
              +{formatCurrency(investment.estimatedMonthlyIncome)}/mês
            </span>
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="font-semibold text-gray-900 text-sm">
            {formatCurrency(investment.balance)}
          </p>
        </div>
      </div>
      <div className="flex gap-1 mt-0.5">
        <Button variant="ghost" size="sm" onClick={onUpdateBalance} className="text-xs">
          <RefreshCw size={12} />
          Saldo
        </Button>
        <Button variant="ghost" size="sm" onClick={onEdit} className="text-xs">
          <Pencil size={12} />
          Editar
        </Button>
        <Button variant="ghost" size="sm" onClick={onDelete} className="text-xs">
          <Trash2 size={12} className="text-red-400" />
          Excluir
        </Button>
      </div>
    </div>
  )
}
