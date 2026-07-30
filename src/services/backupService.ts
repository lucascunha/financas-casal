import { loadFromStorage, saveToStorage } from './storage'
import type { Account, BalanceHistoryEntry, AppSettings } from '@/types'

interface BackupData {
  version: number
  exportedAt: string
  accounts: Account[]
  history: BalanceHistoryEntry[]
  settings: AppSettings
}

export const backupService = {
  export(): void {
    const data: BackupData = {
      version: 1,
      exportedAt: new Date().toISOString(),
      accounts: loadFromStorage('accounts', []),
      history: loadFromStorage('history', []),
      settings: loadFromStorage('settings', { cdiAnnualRate: 15 }),
    }

    const json = JSON.stringify(data, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `reserva-familiar-${formatDateForFilename(new Date())}.json`
    anchor.click()
    URL.revokeObjectURL(url)
  },

  import(file: File): Promise<void> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string) as BackupData
          if (!data.version || !data.accounts) {
            throw new Error('Arquivo de backup inválido.')
          }
          saveToStorage('accounts', data.accounts)
          saveToStorage('history', data.history ?? [])
          saveToStorage('settings', data.settings ?? { cdiAnnualRate: 15 })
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

function formatDateForFilename(date: Date): string {
  return date.toISOString().slice(0, 10)
}
