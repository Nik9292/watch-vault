import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import axiosInstance from '@/api/axiosInstance'
import type { Genre } from '@/types'

export const useGenresStore = defineStore('genres', () => {
  const movieGenres = ref<Genre[]>([])
  const tvGenres = ref<Genre[]>([])
  const loaded = ref(false)

  const allGenres = computed(() => {
    const map = new Map<number, Genre>()
    movieGenres.value.forEach((g) => map.set(g.id, g))
    tvGenres.value.forEach((g) => map.set(g.id, g))
    return Array.from(map.values())
  })

  const genreMap = computed(() => {
    const map = new Map<number, string>()
    allGenres.value.forEach((g) => map.set(g.id, g.name))
    return map
  })

  function getGenreName(id: number): string {
    return genreMap.value.get(id) || ''
  }

  async function fetchGenres() {
    if (loaded.value) return

    try {
      const [movieRes, tvRes] = await Promise.all([
        axiosInstance.get<{ genres: Genre[] }>('/genre/movie/list'),
        axiosInstance.get<{ genres: Genre[] }>('/genre/tv/list'),
      ])

      movieGenres.value = movieRes.data.genres
      tvGenres.value = tvRes.data.genres
      loaded.value = true
    } catch (error) {
      console.error('Failed to fetch genres:', error)
    }
  }

  return {
    movieGenres,
    tvGenres,
    allGenres,
    genreMap,
    loaded,
    getGenreName,
    fetchGenres,
  }
})
