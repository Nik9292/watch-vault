import { reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { FilterState } from '@/types'

const DEFAULT_FILTERS: FilterState = {
  genres: [],
  yearFrom: 1950,
  yearTo: new Date().getFullYear(),
  ratingFrom: 0,
  ratingTo: 10,
  sortBy: 'popularity.desc',
  country: '',
}

export function useFilters() {
  const route = useRoute()
  const router = useRouter()

  // Parse from URL query params
  function parseFromQuery(): FilterState {
    const q = route.query
    return {
      genres: q.genres ? String(q.genres).split(',').map(Number).filter(Boolean) : [],
      yearFrom: q.yearFrom ? Number(q.yearFrom) : DEFAULT_FILTERS.yearFrom,
      yearTo: q.yearTo ? Number(q.yearTo) : DEFAULT_FILTERS.yearTo,
      ratingFrom: q.ratingFrom ? Number(q.ratingFrom) : DEFAULT_FILTERS.ratingFrom,
      ratingTo: q.ratingTo ? Number(q.ratingTo) : DEFAULT_FILTERS.ratingTo,
      sortBy: q.sortBy ? String(q.sortBy) : DEFAULT_FILTERS.sortBy,
      country: q.country ? String(q.country) : DEFAULT_FILTERS.country,
    }
  }

  const filters = reactive<FilterState>(parseFromQuery())

  // Sync filters to URL
  watch(
    () => ({ ...filters }),
    (newFilters) => {
      const query: Record<string, string> = {}

      if (newFilters.genres.length) query.genres = newFilters.genres.join(',')
      if (newFilters.yearFrom !== DEFAULT_FILTERS.yearFrom) query.yearFrom = String(newFilters.yearFrom)
      if (newFilters.yearTo !== DEFAULT_FILTERS.yearTo) query.yearTo = String(newFilters.yearTo)
      if (newFilters.ratingFrom !== DEFAULT_FILTERS.ratingFrom) query.ratingFrom = String(newFilters.ratingFrom)
      if (newFilters.ratingTo !== DEFAULT_FILTERS.ratingTo) query.ratingTo = String(newFilters.ratingTo)
      if (newFilters.sortBy !== DEFAULT_FILTERS.sortBy) query.sortBy = newFilters.sortBy
      if (newFilters.country) query.country = newFilters.country

      router.replace({ query })
    },
    { deep: true },
  )

  function resetFilters() {
    Object.assign(filters, { ...DEFAULT_FILTERS, genres: [] })
  }

  function toggleGenre(id: number) {
    const idx = filters.genres.indexOf(id)
    if (idx > -1) {
      filters.genres.splice(idx, 1)
    } else {
      filters.genres.push(id)
    }
  }

  // Build TMDB discover params from filters
  function toDiscoverParams(): Record<string, unknown> {
    const params: Record<string, unknown> = {
      sort_by: filters.sortBy,
      'vote_average.gte': filters.ratingFrom,
      'vote_average.lte': filters.ratingTo,
      'primary_release_date.gte': `${filters.yearFrom}-01-01`,
      'primary_release_date.lte': `${filters.yearTo}-12-31`,
    }
    if (filters.genres.length) {
      params.with_genres = filters.genres.join(',')
    }
    if (filters.country) {
      params.with_origin_country = filters.country
    }
    if (filters.ratingFrom > 0) {
      params['vote_count.gte'] = 50
    }
    return params
  }

  // TV-specific discover params
  function toTvDiscoverParams(): Record<string, unknown> {
    const params: Record<string, unknown> = {
      sort_by: filters.sortBy,
      'vote_average.gte': filters.ratingFrom,
      'vote_average.lte': filters.ratingTo,
      'first_air_date.gte': `${filters.yearFrom}-01-01`,
      'first_air_date.lte': `${filters.yearTo}-12-31`,
    }
    if (filters.genres.length) {
      params.with_genres = filters.genres.join(',')
    }
    if (filters.country) {
      params.with_origin_country = filters.country
    }
    if (filters.ratingFrom > 0) {
      params['vote_count.gte'] = 50
    }
    return params
  }

  return {
    filters,
    resetFilters,
    toggleGenre,
    toDiscoverParams,
    toTvDiscoverParams,
  }
}
