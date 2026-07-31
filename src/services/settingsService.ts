import { api } from '@/api/client'
import type { AppSettings } from '@/types'

export const settingsService = {
  get(): Promise<AppSettings> {
    return api.get('/settings')
  },

  save(settings: AppSettings): Promise<AppSettings> {
    return api.put('/settings', settings)
  },
}
