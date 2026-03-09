import { describe, it, expect, vi } from 'vitest'
import { ref, nextTick } from 'vue'
import { useDebounce } from '@/composables/useDebounce'

describe('useDebounce', () => {
  it('should return initial value immediately', () => {
    const source = ref('hello')
    const debounced = useDebounce(source, 300)
    expect(debounced.value).toBe('hello')
  })

  it('should debounce value changes', async () => {
    vi.useFakeTimers()
    const source = ref('initial')
    const debounced = useDebounce(source, 300)

    source.value = 'changed'
    await nextTick()

    // Value should not have changed yet
    expect(debounced.value).toBe('initial')

    // Advance time
    vi.advanceTimersByTime(300)
    await nextTick()

    expect(debounced.value).toBe('changed')
    vi.useRealTimers()
  })

  it('should reset timer on rapid changes', async () => {
    vi.useFakeTimers()
    const source = ref('a')
    const debounced = useDebounce(source, 300)

    source.value = 'b'
    await nextTick()
    vi.advanceTimersByTime(100)

    source.value = 'c'
    await nextTick()
    vi.advanceTimersByTime(100)

    source.value = 'd'
    await nextTick()

    // Not enough time has passed for any value
    expect(debounced.value).toBe('a')

    vi.advanceTimersByTime(300)
    await nextTick()

    // Should have the last value
    expect(debounced.value).toBe('d')
    vi.useRealTimers()
  })
})
