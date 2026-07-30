import { create } from 'zustand'
import { accountService, historyService } from '@/services/accountService'
import { settingsService } from '@/services/settingsService'
import type { Account, AppSettings, BalanceHistoryEntry } from '@/types'

export interface Filters {
  search: string
  owner: string
  institution: string
  accountType: string
}

interface AppState {
  accounts: Account[]
  settings: AppSettings
  filters: Filters

  saveAccount: (account: Account) => void
  deleteAccount: (id: string) => void
  updateBalance: (id: string, newBalance: number) => void
  updateSettings: (settings: AppSettings) => void
  setFilter: (key: keyof Filters, value: string) => void
  resetFilters: () => void
  reloadFromStorage: () => void
  getHistory: () => BalanceHistoryEntry[]
}

const EMPTY_FILTERS: Filters = {
  search: '',
  owner: '',
  institution: '',
  accountType: '',
}

export const useAppStore = create<AppState>((set) => ({
  accounts: accountService.getAll(),
  settings: settingsService.get(),
  filters: EMPTY_FILTERS,

  saveAccount(account) {
    accountService.save(account)
    set({ accounts: accountService.getAll() })
  },

  deleteAccount(id) {
    accountService.delete(id)
    set({ accounts: accountService.getAll() })
  },

  updateBalance(id, newBalance) {
    accountService.updateBalance(id, newBalance)
    set({ accounts: accountService.getAll() })
  },

  updateSettings(settings) {
    settingsService.save(settings)
    set({ settings })
  },

  setFilter(key, value) {
    set((state) => ({ filters: { ...state.filters, [key]: value } }))
  },

  resetFilters() {
    set({ filters: EMPTY_FILTERS })
  },

  reloadFromStorage() {
    set({
      accounts: accountService.getAll(),
      settings: settingsService.get(),
    })
  },

  getHistory() {
    return historyService.getAll()
  },
}))
