// Migração automática do modelo v1 (Account) para v2 (Institution + Investment).
// Executa uma única vez na inicialização da aplicação, detectando a chave legada.

import { loadFromStorage, saveToStorage, removeFromStorage } from './storage'
import { generateId } from '@/utils/generateId'
import type { Institution, Investment, InvestmentType, LegacyAccount } from '@/types'

const TYPE_MAP: Record<string, InvestmentType> = {
  'Conta Corrente': 'Saldo Disponível',
  'Conta Remunerada': 'Conta Remunerada',
  Caixinha: 'Caixinha',
  CDB: 'CDB',
  'Tesouro Direto': 'Tesouro Direto',
  Fundo: 'Fundo',
  Outro: 'Outro',
}

export function runMigrationIfNeeded(): void {
  const legacyAccounts = loadFromStorage<LegacyAccount[]>('legacyAccounts', [])

  if (legacyAccounts.length === 0) return

  const institutions: Institution[] = []
  const investments: Investment[] = []

  for (const account of legacyAccounts) {
    // Cada conta antiga vira uma instituição com uma única aplicação
    const institution: Institution = {
      id: account.id,
      name: account.institution,
      owner: account.owner,
      createdAt: account.createdAt,
    }

    const investment: Investment = {
      id: generateId(),
      institutionId: account.id,
      name: account.accountName,
      investmentType: TYPE_MAP[account.accountType] ?? 'Outro',
      balance: account.balance,
      cdiPercentage: account.cdiPercentage,
      objective: account.objective,
      notes: account.notes,
      updatedAt: account.updatedAt,
      createdAt: account.createdAt,
    }

    institutions.push(institution)
    investments.push(investment)
  }

  // Preserva institutions e investments já existentes (caso migração parcial)
  const existingInstitutions = loadFromStorage<Institution[]>('institutions', [])
  const existingInvestments = loadFromStorage<Investment[]>('investments', [])

  const existingIds = new Set(existingInstitutions.map((i) => i.id))
  const newInstitutions = institutions.filter((i) => !existingIds.has(i.id))

  saveToStorage('institutions', [...existingInstitutions, ...newInstitutions])
  saveToStorage('investments', [...existingInvestments, ...investments.filter(inv => newInstitutions.some(i => i.id === inv.institutionId))])

  // Remove a chave legada para não migrar novamente
  removeFromStorage('legacyAccounts')

  console.info(`[Migração] ${newInstitutions.length} conta(s) convertida(s) com sucesso.`)
}
