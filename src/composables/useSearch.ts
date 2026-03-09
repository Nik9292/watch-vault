import { ref, watch } from 'vue'
import { useDebounce } from './useDebounce'
import axiosInstance from '@/api/axiosInstance'
import type { ApiResponse, MultiSearchResult } from '@/types'

export function useSearch() {
  const query = ref('')
  const debouncedQuery = useDebounce(query, 400)
  const suggestions = ref<MultiSearchResult[]>([])
  const loading = ref(false)
  const showSuggestions = ref(false)
  let abortController: AbortController | null = null

  watch(debouncedQuery, async (newQuery) => {
    if (!newQuery || newQuery.length < 2) {
      suggestions.value = []
      showSuggestions.value = false
      return
    }

    if (abortController) abortController.abort()
    abortController = new AbortController()

    loading.value = true
    try {
      const { data } = await axiosInstance.get<ApiResponse<MultiSearchResult>>('/search/multi', {
        params: { query: newQuery, page: 1 },
        signal: abortController.signal,
      })
      suggestions.value = data.results.slice(0, 5)
      showSuggestions.value = true
    } catch {
      // Cancelled or failed
    } finally {
      loading.value = false
    }
  })

  function clearSearch() {
    query.value = ''
    suggestions.value = []
    showSuggestions.value = false
  }

  function hideSuggestions() {
    showSuggestions.value = false
  }

  return {
    query,
    debouncedQuery,
    suggestions,
    loading,
    showSuggestions,
    clearSearch,
    hideSuggestions,
  }
}
