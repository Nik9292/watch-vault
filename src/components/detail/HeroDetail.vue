<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { backdropUrl, posterUrl, MediaType } from '@/types'
import type { MovieDetail, TvShowDetail, Genre, Movie, TvShow } from '@/types'
import { useFavorites } from '@/composables/useFavorites'

const props = defineProps<{ item: MovieDetail | TvShowDetail; mediaType: MediaType.Movie | MediaType.Tv }>()

const router = useRouter()
const { isLiked, isFavorite, isWatched, getUserRating, toggleLike, toggleFavorite, toggleWatched, setRating } = useFavorites()

const title = computed(() => props.mediaType === MediaType.Movie ? (props.item as MovieDetail).title : (props.item as TvShowDetail).name)
const originalTitle = computed(() => props.mediaType === MediaType.Movie ? (props.item as MovieDetail).original_title : (props.item as TvShowDetail).original_name)
const year = computed(() => {
  const d = props.mediaType === MediaType.Movie ? (props.item as MovieDetail).release_date : (props.item as TvShowDetail).first_air_date
  return d ? d.substring(0, 4) : ''
})
const runtime = computed(() => {
  if (props.mediaType === MediaType.Movie) {
    const min = (props.item as MovieDetail).runtime
    if (!min) return ''
    return `${Math.floor(min / 60)}ч ${min % 60}мин`
  }
  const eps = (props.item as TvShowDetail).episode_run_time
  return eps?.length ? `~${eps[0]} мин/серия` : ''
})
const countries = computed(() => props.item.production_countries?.map(c => c.name).join(', ') || '')
const rating = computed(() => props.item.vote_average.toFixed(1))
const userRating = computed(() => getUserRating(props.item.id))

function goToGenre(genre: Genre) {
  const base = props.mediaType === MediaType.Movie ? '/movies' : '/tv'
  router.push({ path: base, query: { genres: String(genre.id) } })
}

const fakeItem = computed(() => {
  if (props.mediaType === MediaType.Movie) {
    const m = props.item as MovieDetail
    return { id: m.id, title: m.title, poster_path: m.poster_path, vote_average: m.vote_average, genre_ids: m.genres.map(g => g.id), overview: m.overview, backdrop_path: m.backdrop_path, vote_count: m.vote_count, popularity: m.popularity, original_language: m.original_language, release_date: m.release_date, original_title: m.original_title, adult: false, video: false } as Movie
  }
  const t = props.item as TvShowDetail
  return { id: t.id, name: t.name, poster_path: t.poster_path, vote_average: t.vote_average, genre_ids: t.genres.map(g => g.id), overview: t.overview, backdrop_path: t.backdrop_path, vote_count: t.vote_count, popularity: t.popularity, original_language: t.original_language, first_air_date: t.first_air_date, original_name: t.original_name, origin_country: t.origin_country || [] } as TvShow
})

function handleRate(value: number) { setRating(fakeItem.value, value) }
</script>

<template>
  <div :class="$style.hero">
    <div
      :class="$style.backdrop"
      :style="{ backgroundImage: `url(${backdropUrl(item.backdrop_path)})` }"
    />
    <div :class="$style.overlay" />
    <div :class="$style.content">
      <img
        :src="posterUrl(item.poster_path, 'w500')"
        :alt="title"
        :class="$style.poster"
      />
      <div :class="$style.info">
        <h1 :class="$style.title">{{ title }}</h1>
        <p
          v-if="originalTitle !== title"
          :class="$style.originalTitle"
        >
          {{ originalTitle }}
        </p>
        <div :class="$style.ratingRow">
          <div :class="$style.tmdbRating">
            <svg viewBox="0 0 24 24" fill="#FFC107" width="20" height="20">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            <span :class="$style.ratingValue">{{ rating }}</span>
            <span :class="$style.ratingLabel">TMDB</span>
          </div>
          <div
            v-if="userRating"
            :class="$style.userRating"
          >
            Ваша оценка: <span :class="$style.userRatingVal">{{ userRating }}</span>
          </div>
        </div>
        <div :class="$style.meta">
          <span v-if="year">{{ year }}</span>
          <span v-if="countries">{{ countries }}</span>
          <span v-if="runtime">{{ runtime }}</span>
        </div>
        <div :class="$style.genres">
          <button
            v-for="genre in item.genres"
            :key="genre.id"
            :class="$style.genreChip"
            @click="goToGenre(genre)"
          >
            {{ genre.name }}
          </button>
        </div>
        <p
          v-if="item.overview"
          :class="$style.overview"
        >
          {{ item.overview }}
        </p>
        <div :class="$style.actionsRow">
          <button
            :class="[$style.actionBtn, { [$style.active]: isLiked(item.id) }]"
            @click="toggleLike(fakeItem)"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            <span>Нравится</span>
          </button>
          <button
            :class="[$style.actionBtn, { [$style.active]: isFavorite(item.id) }]"
            @click="toggleFavorite(fakeItem)"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
              <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
            </svg>
            <span>В избранное</span>
          </button>
          <button
            :class="[$style.actionBtn, { [$style.active]: isWatched(item.id) }]"
            @click="toggleWatched(fakeItem)"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
              <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.76 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
            </svg>
            <span>Просмотрено</span>
          </button>
        </div>
        <div :class="$style.starsRow">
          <span :class="$style.starsLabel">Оценить:</span>
          <div :class="$style.stars">
            <button
              v-for="n in 10"
              :key="n"
              :class="[$style.star, { [$style.starActive]: userRating !== null && n <= userRating }]"
              @click="handleRate(n)"
            >
              ★
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style module lang="scss">
@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.hero {
  position: relative;
  min-height: 500px;
  display: flex;
  align-items: flex-end;
}

.backdrop {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center top;
}

.overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, $bg-primary 0%, rgba($bg-primary, 0.95) 20%, rgba($bg-primary, 0.7) 50%, rgba($bg-primary, 0.4) 100%);
}

.content {
  @include container;
  position: relative;
  z-index: 1;
  display: flex;
  gap: 32px;
  padding-top: 100px;
  padding-bottom: 40px;

  @include respond-to('mobile') {
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 24px;
  }
}

.poster {
  width: 300px;
  border-radius: $card-radius;
  box-shadow: $shadow-lg;
  flex-shrink: 0;

  @include respond-to('tablet') {
    width: 220px;
  }

  @include respond-to('mobile') {
    width: 200px;
  }
}

.info {
  flex: 1;
  min-width: 0;
}

.title {
  font-size: $font-size-3xl;
  font-weight: 800;
  color: $text-primary;
  margin: 0 0 4px;
  line-height: 1.2;

  @include respond-to('mobile') {
    font-size: $font-size-2xl;
  }
}

.originalTitle {
  font-size: $font-size-base;
  color: $text-muted;
  margin: 0 0 12px;
  font-style: italic;
}

.ratingRow {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 12px;

  @include respond-to('mobile') {
    justify-content: center;
  }
}

.tmdbRating {
  display: flex;
  align-items: center;
  gap: 6px;
}

.ratingValue {
  font-size: $font-size-xl;
  font-weight: 700;
  color: $text-primary;
}

.ratingLabel {
  font-size: $font-size-xs;
  color: $text-muted;
  text-transform: uppercase;
}

.userRating {
  font-size: $font-size-sm;
  color: $text-secondary;
}

.userRatingVal {
  font-weight: 700;
  color: $accent-red;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
  font-size: $font-size-sm;
  color: $text-secondary;

  span {
    &::after {
      content: '·';
      margin-left: 8px;
      color: $text-muted;
    }

    &:last-child::after {
      content: '';
    }
  }

  @include respond-to('mobile') {
    justify-content: center;
  }
}

.genres {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;

  @include respond-to('mobile') {
    justify-content: center;
  }
}

.genreChip {
  @include btn-reset;
  padding: 4px 14px;
  border-radius: 20px;
  font-size: $font-size-xs;
  color: $text-primary;
  background: rgba($accent-blue, 0.3);
  border: 1px solid rgba($accent-blue, 0.5);
  transition: all $transition-fast;

  &:hover {
    background: rgba($accent-red, 0.2);
    border-color: $accent-red;
    color: $accent-red;
  }
}

.overview {
  font-size: $font-size-sm;
  color: $text-secondary;
  line-height: 1.7;
  margin: 0 0 20px;
  max-width: 700px;
}

.actionsRow {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;

  @include respond-to('mobile') {
    justify-content: center;
    flex-wrap: wrap;
  }
}

.actionBtn {
  @include btn-reset;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: 24px;
  font-size: $font-size-sm;
  color: $text-secondary;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid $border-color;
  transition: all $transition-fast;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    color: $text-primary;
  }
}

.active {
  color: $accent-red;
  background: rgba($accent-red, 0.1);
  border-color: rgba($accent-red, 0.3);
}

.starsRow {
  display: flex;
  align-items: center;
  gap: 10px;

  @include respond-to('mobile') {
    justify-content: center;
  }
}

.starsLabel {
  font-size: $font-size-sm;
  color: $text-muted;
}

.stars {
  display: flex;
  gap: 2px;
}

.star {
  @include btn-reset;
  font-size: 22px;
  color: rgba(255, 255, 255, 0.15);
  transition: color $transition-fast, transform $transition-fast;

  &:hover {
    color: #FFC107;
    transform: scale(1.2);
  }
}

.starActive {
  color: #FFC107;
}
</style>
