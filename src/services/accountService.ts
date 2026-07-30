// Serviço de contas — toda lógica de persistência passa por aqui.
// Para migrar ao backend, basta reimplementar estas funções com fetch().

import { loadFromStorage, saveToStorage } from './storage'
import { generateId } from '@/utils/generateId'
import type { Account, BalanceHistoryEntry } from '@/types'

export const accountService = {
  getAll(): Account[] {
    return loadFromStorage('accounts', [])
  },

  save(account: Account): void {
    const accounts = this.getAll()
    const idx = accounts.findIndex((a) => a.id === account.id)
    if (idx >= 0) {
      accounts[idx] = account
    } else {
      accounts.push(account)
    }
    saveToStorage('accounts', accounts)
  },

  delete(id: string): void {
    const accounts = this.getAll().filter((a) => a.id !== id)
    saveToStorage('accounts', accounts)
  },

  updateBalance(id: string, newBalance: number): void {
    const accounts = this.getAll()
    const account = accounts.find((a) => a.id === id)
    if (!account) return

    historyService.record(id, account.balance, newBalance)
    account.balance = newBalance
    account.updatedAt = new Date().toISOString()
    saveToStorage('accounts', accounts)
  },
}

export const historyService = {
  getAll(): BalanceHistoryEntry[] {
    return loadFromStorage('history', [])
  },

  getByAccount(accountId: string): BalanceHistoryEntry[] {
    return this.getAll().filter((h) => h.accountId === accountId)
  },

  record(accountId: string, previousBalance: number, newBalance: number): void {
    const history = this.getAll()
    history.push({
      id: generateId(),
      accountId,
      previousBalance,
      newBalance,
      recordedAt: new Date().toISOString(),
    })
    saveToStorage('history', history)
  },
}
