import axiosInstance from './axiosInstance'
import type { PersonDetail, PersonCredits } from '@/types'

export const personApi = {
  getDetails(id: number, signal?: AbortSignal) {
    return axiosInstance.get<PersonDetail>(`/person/${id}`, { signal })
  },

  getCombinedCredits(id: number, signal?: AbortSignal) {
    return axiosInstance.get<PersonCredits>(`/person/${id}/combined_credits`, { signal })
  },
}
