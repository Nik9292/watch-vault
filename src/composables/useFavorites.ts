import { useFavoritesStore } from '@/stores/useFavoritesStore'
import type { Movie, TvShow, UserMediaAction } from '@/types'
import { MediaType, isMovie } from '@/types'

export function useFavorites() {
  const store = useFavoritesStore()

  function toUserMediaAction(item: Movie | TvShow): UserMediaAction {
    const title = isMovie(item) ? item.title : item.name
    return {
      id: item.id,
      mediaType: isMovie(item) ? MediaType.Movie : MediaType.Tv,
      title,
      posterPath: item.poster_path,
      addedAt: Date.now(),
    }
  }

  function toggleLike(item: Movie | TvShow) {
    store.toggleLike(toUserMediaAction(item))
  }

  function toggleFavorite(item: Movie | TvShow) {
    store.toggleFavorite(toUserMediaAction(item))
  }

  function toggleWatched(item: Movie | TvShow) {
    store.toggleWatched(toUserMediaAction(item))
  }

  function setRating(item: Movie | TvShow, rating: number) {
    store.setRating(toUserMediaAction(item), rating)
  }

  return {
    isLiked: store.isLiked,
    isFavorite: store.isFavorite,
    isWatched: store.isWatched,
    getUserRating: store.getUserRating,
    toggleLike,
    toggleFavorite,
    toggleWatched,
    setRating,
  }
}
