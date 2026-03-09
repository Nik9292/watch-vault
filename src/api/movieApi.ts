import axiosInstance from './axiosInstance'
import type { ApiResponse, Movie, MovieDetail } from '@/types'

export const movieApi = {
  getPopular(page = 1, signal?: AbortSignal) {
    return axiosInstance.get<ApiResponse<Movie>>('/movie/popular', {
      params: { page },
      signal,
    })
  },

  getTrending(timeWindow: 'day' | 'week' = 'week', page = 1, signal?: AbortSignal) {
    return axiosInstance.get<ApiResponse<Movie>>(`/trending/movie/${timeWindow}`, {
      params: { page },
      signal,
    })
  },

  getTrendingAll(timeWindow: 'day' | 'week' = 'week', page = 1, signal?: AbortSignal) {
    return axiosInstance.get<ApiResponse<Movie>>(`/trending/all/${timeWindow}`, {
      params: { page },
      signal,
    })
  },

  getDetails(id: number, signal?: AbortSignal) {
    return axiosInstance.get<MovieDetail>(`/movie/${id}`, {
      params: { append_to_response: 'videos,credits,similar' },
      signal,
    })
  },

  getRecommendations(id: number, page = 1, signal?: AbortSignal) {
    return axiosInstance.get<ApiResponse<Movie>>(`/movie/${id}/recommendations`, {
      params: { page },
      signal,
    })
  },

  discover(params: Record<string, unknown> = {}, signal?: AbortSignal) {
    return axiosInstance.get<ApiResponse<Movie>>('/discover/movie', {
      params,
      signal,
    })
  },

  searchMulti(query: string, page = 1, signal?: AbortSignal) {
    return axiosInstance.get<ApiResponse<unknown>>('/search/multi', {
      params: { query, page },
      signal,
    })
  },
}
