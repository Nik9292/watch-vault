import { ref, shallowRef, type Ref, type ShallowRef } from 'vue'
import axios from 'axios'

interface UseApiReturn<T> {
  data: ShallowRef<T | null>
  loading: Ref<boolean>
  error: Ref<string | null>
  execute: (...args: unknown[]) => Promise<T | null>
  abort: () => void
}

export function useApi<T>(
  apiFn: (...args: unknown[]) => Promise<{ data: T }>,
): UseApiReturn<T> {
  const data = shallowRef<T | null>(null) as ShallowRef<T | null>
  const loading = ref(false)
  const error = ref<string | null>(null)
  let abortController: AbortController | null = null

  function abort() {
    if (abortController) {
      abortController.abort()
      abortController = null
    }
  }

  async function execute(...args: unknown[]): Promise<T | null> {
    abort()
    abortController = new AbortController()

    loading.value = true
    error.value = null

    try {
      const response = await apiFn(...args, abortController.signal)
      data.value = response.data
      return response.data
    } catch (err) {
      if (axios.isCancel(err)) {
        return null
      }
      error.value = err instanceof Error ? err.message : 'Unknown error'
      return null
    } finally {
      loading.value = false
    }
  }

  return { data, loading, error, execute, abort }
}
