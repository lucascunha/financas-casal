// ── Tipos de domínio ─────────────────────────────────────────────────────────

export type InvestmentType =
  | 'Saldo Disponível'
  | 'Caixinha'
  | 'Conta Remunerada'
  | 'CDB'
  | 'Tesouro Direto'
  | 'Fundo'
  | 'Outro'

export type AccountObjective =
  | 'Reserva de Emergência'
  | 'Casa'
  | 'Viagem'
  | 'Investimentos'
  | 'Aposentadoria'
  | string

// Uma instituição financeira (Nubank, PicPay, Itaú…)
export interface Institution {
  id: string
  name: string   // nome da instituição
  owner: string  // titular (Lucas, Ana…)
  createdAt: string
}

// Uma aplicação dentro de uma instituição (saldo disponível, caixinha, CDB…)
export interface Investment {
  id: string
  institutionId: string
  name: string
  investmentType: InvestmentType
  balance: number
  cdiPercentage: number
  objective?: AccountObjective
  notes?: string
  updatedAt: string
  createdAt: string
}

export interface BalanceHistoryEntry {
  id: string
  investmentId: string
  previousBalance: number
  newBalance: number
  recordedAt: string
}

export interface AppSettings {
  cdiAnnualRate: number // Ex: 15 para 15% ao ano
}

// ── Tipos calculados — não persistem, derivados na hora do render ─────────────

export interface InvestmentWithMetrics extends Investment {
  annualRate: number
  monthlyRate: number
  estimatedMonthlyIncome: number
  estimatedAnnualIncome: number
  freshnessStatus: 'fresh' | 'warning' | 'stale'
}

export interface InstitutionWithMetrics extends Institution {
  investments: InvestmentWithMetrics[]
  totalBalance: number
  weightedAverageCdi: number   // % do CDI — média ponderada pelo saldo
  weightedAnnualRate: number   // taxa anual equivalente
  estimatedMonthlyIncome: number
  estimatedAnnualIncome: number
  lastUpdatedAt: string        // data da aplicação mais recentemente atualizada
  freshnessStatus: 'fresh' | 'warning' | 'stale'
}

export interface DashboardSummary {
  totalBalance: number
  institutionCount: number
  investmentCount: number
  weightedAverageCdi: number
  weightedAnnualRate: number
  estimatedMonthlyIncome: number
  estimatedAnnualIncome: number
}

// ── Tipo legado — usado apenas na migração ────────────────────────────────────

export interface LegacyAccount {
  id: string
  institution: string
  accountName: string
  owner: string
  accountType: string
  objective?: string
  balance: number
  cdiPercentage: number
  notes?: string
  updatedAt: string
  createdAt: string
}
