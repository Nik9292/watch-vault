import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useFavoritesStore } from '@/stores/useFavoritesStore'
import { MediaType } from '@/types'
import type { UserMediaAction } from '@/types'

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value }),
    removeItem: vi.fn((key: string) => { delete store[key] }),
    clear: vi.fn(() => { store = {} }),
  }
})()

Object.defineProperty(window, 'localStorage', { value: localStorageMock })

const mockMovie: UserMediaAction = {
  id: 123,
  mediaType: MediaType.Movie,
  title: 'Test Movie',
  posterPath: '/test.jpg',
  addedAt: Date.now(),
}

const mockTv: UserMediaAction = {
  id: 456,
  mediaType: MediaType.Tv,
  title: 'Test TV',
  posterPath: '/test-tv.jpg',
  addedAt: Date.now(),
}

describe('useFavoritesStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorageMock.clear()
  })

  describe('toggleLike', () => {
    it('should add item to likes', () => {
      const store = useFavoritesStore()
      store.toggleLike(mockMovie)

      expect(store.likes).toHaveLength(1)
      expect(store.isLiked(123)).toBe(true)
    })

    it('should remove item from likes on second toggle', () => {
      const store = useFavoritesStore()
      store.toggleLike(mockMovie)
      store.toggleLike(mockMovie)

      expect(store.likes).toHaveLength(0)
      expect(store.isLiked(123)).toBe(false)
    })

    it('should persist to localStorage', () => {
      const store = useFavoritesStore()
      store.toggleLike(mockMovie)

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'watchvault_likes',
        expect.any(String),
      )
    })
  })

  describe('toggleFavorite', () => {
    it('should add and remove favorites', () => {
      const store = useFavoritesStore()
      store.toggleFavorite(mockMovie)
      expect(store.isFavorite(123)).toBe(true)

      store.toggleFavorite(mockMovie)
      expect(store.isFavorite(123)).toBe(false)
    })
  })

  describe('toggleWatched', () => {
    it('should add and remove watched', () => {
      const store = useFavoritesStore()
      store.toggleWatched(mockTv)
      expect(store.isWatched(456)).toBe(true)

      store.toggleWatched(mockTv)
      expect(store.isWatched(456)).toBe(false)
    })
  })

  describe('setRating', () => {
    it('should set rating for item', () => {
      const store = useFavoritesStore()
      store.setRating(mockMovie, 8)

      expect(store.getUserRating(123)).toBe(8)
    })

    it('should update existing rating', () => {
      const store = useFavoritesStore()
      store.setRating(mockMovie, 7)
      store.setRating(mockMovie, 9)

      expect(store.getUserRating(123)).toBe(9)
      expect(store.ratings).toHaveLength(1)
    })

    it('should return null for unrated item', () => {
      const store = useFavoritesStore()
      expect(store.getUserRating(999)).toBeNull()
    })
  })

  describe('removeRating', () => {
    it('should remove rating', () => {
      const store = useFavoritesStore()
      store.setRating(mockMovie, 8)
      store.removeRating(123, MediaType.Movie)

      expect(store.getUserRating(123)).toBeNull()
    })
  })

  describe('getItemsByType', () => {
    it('should filter by media type', () => {
      const store = useFavoritesStore()
      store.toggleLike(mockMovie)
      store.toggleLike(mockTv)

      const movies = store.getItemsByType(store.likes, MediaType.Movie)
      expect(movies).toHaveLength(1)
      expect(movies[0].id).toBe(123)

      const tvShows = store.getItemsByType(store.likes, MediaType.Tv)
      expect(tvShows).toHaveLength(1)
      expect(tvShows[0].id).toBe(456)
    })

    it('should return all items without filter', () => {
      const store = useFavoritesStore()
      store.toggleLike(mockMovie)
      store.toggleLike(mockTv)

      const all = store.getItemsByType(store.likes)
      expect(all).toHaveLength(2)
    })
  })
})
