import { loadFromStorage, saveToStorage } from './storage'
import type { AppSettings } from '@/types'

const DEFAULT_SETTINGS: AppSettings = {
  cdiAnnualRate: 15,
}

export const settingsService = {
  get(): AppSettings {
    return loadFromStorage('settings', DEFAULT_SETTINGS)
  },

  save(settings: AppSettings): void {
    saveToStorage('settings', settings)
  },
}
