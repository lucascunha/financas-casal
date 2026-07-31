import { api } from '@/api/client'
import type { Institution, Investment, BalanceHistoryEntry, AppSettings } from '@/types'

interface BackupData {
  version: number
  exportedAt: string
  institutions: Institution[]
  investments: Investment[]
  history: BalanceHistoryEntry[]
  settings: AppSettings
}

export const backupService = {
  async export(): Promise<void> {
    const [institutions, investments, history, settings] = await Promise.all([
      api.get<Institution[]>('/institutions'),
      api.get<Investment[]>('/investments'),
      api.get<BalanceHistoryEntry[]>('/history'),
      api.get<AppSettings>('/settings'),
    ])

    const data: BackupData = {
      version: 2,
      exportedAt: new Date().toISOString(),
      institutions,
      investments,
      history,
      settings,
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `reserva-familiar-${new Date().toISOString().slice(0, 10)}.json`
    anchor.click()
    URL.revokeObjectURL(url)
  },

  import(file: File): Promise<void> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = async (e) => {
        try {
          const data = JSON.parse(e.target?.result as string) as BackupData
          if (!data.version || !data.institutions || !data.investments) {
            throw new Error('Arquivo de backup inválido ou incompatível.')
          }
          if (data.version < 2) {
            throw new Error('Backup da versão 1 não é suportado. Use a exportação da versão anterior para migrar.')
          }

          // Upload de todos os dados em paralelo
          await Promise.all([
            ...data.institutions.map((i) => api.put(`/institutions/${i.id}`, i)),
            ...data.investments.map((i) => api.put(`/investments/${i.id}`, i)),
            ...data.history.map((h) => api.post('/history', h)),
            api.put('/settings', data.settings),
          ])

          resolve()
        } catch (err) {
          reject(err)
        }
      }
      reader.onerror = () => reject(new Error('Erro ao ler o arquivo.'))
      reader.readAsText(file)
    })
  },
}
