import { create } from 'zustand'
import { institutionService } from '@/services/institutionService'
import { investmentService, historyService } from '@/services/investmentService'
import { settingsService } from '@/services/settingsService'
import type { Institution, Investment, BalanceHistoryEntry, AppSettings } from '@/types'

export interface Filters {
  owner: string
  search: string
}

interface AppState {
  institutions: Institution[]
  investments: Investment[]
  settings: AppSettings
  filters: Filters
  isLoading: boolean
  error: string | null

  saveInstitution: (institution: Institution) => Promise<void>
  deleteInstitution: (id: string) => Promise<void>
  saveInvestment: (investment: Investment) => Promise<void>
  deleteInvestment: (id: string) => Promise<void>
  updateBalance: (investmentId: string, newBalance: number) => Promise<void>
  updateSettings: (settings: AppSettings) => Promise<void>
  setFilter: (key: keyof Filters, value: string) => void
  resetFilters: () => void
  reloadFromServer: () => Promise<void>
  getHistory: (investmentId: string) => Promise<BalanceHistoryEntry[]>
}

const DEFAULT_FILTERS: Filters = { owner: '', search: '' }
const DEFAULT_SETTINGS: AppSettings = { cdiAnnualRate: 15 }

export const useAppStore = create<AppState>((set) => ({
  institutions: [],
  investments: [],
  settings: DEFAULT_SETTINGS,
  filters: DEFAULT_FILTERS,
  isLoading: false,
  error: null,

  async saveInstitution(institution) {
    await institutionService.save(institution)
    set({ institutions: await institutionService.getAll() })
  },

  async deleteInstitution(id) {
    await institutionService.delete(id)
    await investmentService.deleteByInstitution(id)
    const [institutions, investments] = await Promise.all([
      institutionService.getAll(),
      investmentService.getAll(),
    ])
    set({ institutions, investments })
  },

  async saveInvestment(investment) {
    await investmentService.save(investment)
    set({ investments: await investmentService.getAll() })
  },

  async deleteInvestment(id) {
    await investmentService.delete(id)
    set({ investments: await investmentService.getAll() })
  },

  async updateBalance(investmentId, newBalance) {
    await investmentService.updateBalance(investmentId, newBalance)
    set({ investments: await investmentService.getAll() })
  },

  async updateSettings(settings) {
    await settingsService.save(settings)
    set({ settings })
  },

  setFilter(key, value) {
    set((state) => ({ filters: { ...state.filters, [key]: value } }))
  },

  resetFilters() {
    set({ filters: DEFAULT_FILTERS })
  },

  async reloadFromServer() {
    set({ isLoading: true, error: null })
    try {
      const [institutions, investments, settings] = await Promise.all([
        institutionService.getAll(),
        investmentService.getAll(),
        settingsService.get(),
      ])
      set({ institutions, investments, settings, isLoading: false })
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Erro ao carregar dados.'
      set({ isLoading: false, error: msg })
    }
  },

  async getHistory(investmentId) {
    const all = await historyService.getAll()
    return all.filter((h) => h.investmentId === investmentId)
  },
}))
