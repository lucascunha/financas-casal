export type AccountType =
  | 'Conta Corrente'
  | 'Conta Remunerada'
  | 'Caixinha'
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

export interface Account {
  id: string
  institution: string
  accountName: string
  owner: string
  accountType: AccountType
  objective?: AccountObjective
  balance: number
  cdiPercentage: number
  notes?: string
  updatedAt: string // ISO string — fácil de serializar no localStorage
  createdAt: string
}

export interface BalanceHistoryEntry {
  id: string
  accountId: string
  previousBalance: number
  newBalance: number
  recordedAt: string
}

export interface AppSettings {
  cdiAnnualRate: number // Ex: 15 para 15%
}

// Tipo calculado — não persiste, derivado na hora do render
export interface AccountWithMetrics extends Account {
  annualRate: number          // CDI × cdiPercentage
  monthlyRate: number         // (1 + annualRate)^(1/12) − 1
  estimatedMonthlyIncome: number
  estimatedAnnualIncome: number
  freshnessStatus: 'fresh' | 'warning' | 'stale'
}

export interface DashboardSummary {
  totalBalance: number
  accountCount: number
  weightedAverageCdi: number  // % do CDI — média ponderada pelo saldo
  weightedAnnualRate: number  // taxa anual equivalente
  estimatedMonthlyIncome: number
  estimatedAnnualIncome: number
}
