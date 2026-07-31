import { api } from '@/api/client'
import type { Investment, BalanceHistoryEntry } from '@/types'

export const investmentService = {
  getAll(): Promise<Investment[]> {
    return api.get('/investments')
  },

  save(investment: Investment): Promise<Investment> {
    return api.put(`/investments/${investment.id}`, investment)
  },

  delete(id: string): Promise<void> {
    return api.delete(`/investments/${id}`)
  },

  async deleteByInstitution(institutionId: string): Promise<void> {
    const all = await this.getAll()
    const toDelete = all.filter((i) => i.institutionId === institutionId)
    await Promise.all(toDelete.map((i) => this.delete(i.id)))
  },

  async updateBalance(id: string, newBalance: number): Promise<void> {
    const all = await this.getAll()
    const investment = all.find((i) => i.id === id)
    if (!investment) return
    await historyService.record(id, investment.balance, newBalance)
    await this.save({ ...investment, balance: newBalance, updatedAt: new Date().toISOString() })
  },
}

export const historyService = {
  getAll(): Promise<BalanceHistoryEntry[]> {
    return api.get('/history')
  },

  record(investmentId: string, previousBalance: number, newBalance: number): Promise<BalanceHistoryEntry> {
    const entry: BalanceHistoryEntry = {
      id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      investmentId,
      previousBalance,
      newBalance,
      recordedAt: new Date().toISOString(),
    }
    return api.post('/history', entry)
  },
}
