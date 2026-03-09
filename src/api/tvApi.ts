import axiosInstance from './axiosInstance'
import type { ApiResponse, TvShow, TvShowDetail } from '@/types'

export const tvApi = {
  getPopular(page = 1, signal?: AbortSignal) {
    return axiosInstance.get<ApiResponse<TvShow>>('/tv/popular', {
      params: { page },
      signal,
    })
  },

  getDetails(id: number, signal?: AbortSignal) {
    return axiosInstance.get<TvShowDetail>(`/tv/${id}`, {
      params: { append_to_response: 'videos,credits,similar' },
      signal,
    })
  },

  getRecommendations(id: number, page = 1, signal?: AbortSignal) {
    return axiosInstance.get<ApiResponse<TvShow>>(`/tv/${id}/recommendations`, {
      params: { page },
      signal,
    })
  },

  discover(params: Record<string, unknown> = {}, signal?: AbortSignal) {
    return axiosInstance.get<ApiResponse<TvShow>>('/discover/tv', {
      params,
      signal,
    })
  },
}
