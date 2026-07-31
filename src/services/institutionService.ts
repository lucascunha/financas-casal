import { api } from '@/api/client'
import type { Institution } from '@/types'

export const institutionService = {
  getAll(): Promise<Institution[]> {
    return api.get('/institutions')
  },

  save(institution: Institution): Promise<Institution> {
    return api.put(`/institutions/${institution.id}`, institution)
  },

  delete(id: string): Promise<void> {
    return api.delete(`/institutions/${id}`)
  },
}
