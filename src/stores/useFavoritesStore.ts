import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { UserMediaAction, UserRating, MediaType } from '@/types'

const STORAGE_KEYS = {
  likes: 'watchvault_likes',
  favorites: 'watchvault_favorites',
  watched: 'watchvault_watched',
  ratings: 'watchvault_ratings',
} as const

function loadFromStorage<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveToStorage<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data))
}

export const useFavoritesStore = defineStore('favorites', () => {
  // State
  const likes = ref<UserMediaAction[]>(loadFromStorage(STORAGE_KEYS.likes))
  const favorites = ref<UserMediaAction[]>(loadFromStorage(STORAGE_KEYS.favorites))
  const watched = ref<UserMediaAction[]>(loadFromStorage(STORAGE_KEYS.watched))
  const ratings = ref<UserRating[]>(loadFromStorage(STORAGE_KEYS.ratings))

  // Computed getters
  const isLiked = computed(() => (id: number) =>
    likes.value.some((item) => item.id === id),
  )

  const isFavorite = computed(() => (id: number) =>
    favorites.value.some((item) => item.id === id),
  )

  const isWatched = computed(() => (id: number) =>
    watched.value.some((item) => item.id === id),
  )

  const getUserRating = computed(() => (id: number) => {
    const found = ratings.value.find((item) => item.id === id)
    return found ? found.rating : null
  })

  const likedIds = computed(() => likes.value.map((item) => ({ id: item.id, mediaType: item.mediaType })))

  // Actions
  function toggleLike(item: UserMediaAction) {
    const idx = likes.value.findIndex((l) => l.id === item.id && l.mediaType === item.mediaType)
    if (idx > -1) {
      likes.value.splice(idx, 1)
    } else {
      likes.value.push({ ...item, addedAt: Date.now() })
    }
    saveToStorage(STORAGE_KEYS.likes, likes.value)
  }

  function toggleFavorite(item: UserMediaAction) {
    const idx = favorites.value.findIndex((f) => f.id === item.id && f.mediaType === item.mediaType)
    if (idx > -1) {
      favorites.value.splice(idx, 1)
    } else {
      favorites.value.push({ ...item, addedAt: Date.now() })
    }
    saveToStorage(STORAGE_KEYS.favorites, favorites.value)
  }

  function toggleWatched(item: UserMediaAction) {
    const idx = watched.value.findIndex((w) => w.id === item.id && w.mediaType === item.mediaType)
    if (idx > -1) {
      watched.value.splice(idx, 1)
    } else {
      watched.value.push({ ...item, addedAt: Date.now() })
    }
    saveToStorage(STORAGE_KEYS.watched, watched.value)
  }

  function setRating(item: UserMediaAction, rating: number) {
    const idx = ratings.value.findIndex((r) => r.id === item.id && r.mediaType === item.mediaType)
    if (idx > -1) {
      ratings.value[idx].rating = rating
    } else {
      ratings.value.push({ ...item, rating, addedAt: Date.now() })
    }
    saveToStorage(STORAGE_KEYS.ratings, ratings.value)
  }

  function removeRating(id: number, mediaType: MediaType.Movie | MediaType.Tv) {
    const idx = ratings.value.findIndex((r) => r.id === id && r.mediaType === mediaType)
    if (idx > -1) {
      ratings.value.splice(idx, 1)
      saveToStorage(STORAGE_KEYS.ratings, ratings.value)
    }
  }

  function getItemsByType(
    list: UserMediaAction[],
    mediaType?: MediaType.Movie | MediaType.Tv,
  ): UserMediaAction[] {
    if (!mediaType) return list
    return list.filter((item) => item.mediaType === mediaType)
  }

  return {
    likes,
    favorites,
    watched,
    ratings,
    isLiked,
    isFavorite,
    isWatched,
    getUserRating,
    likedIds,
    toggleLike,
    toggleFavorite,
    toggleWatched,
    setRating,
    removeRating,
    getItemsByType,
  }
})
