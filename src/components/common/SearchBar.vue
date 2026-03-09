<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useSearch } from '@/composables/useSearch'
import { MediaType, isMovie, isTvShow, posterUrl } from '@/types'
import type { MultiSearchResult } from '@/types'

const router = useRouter()
const { query, suggestions, loading, showSuggestions, clearSearch, hideSuggestions } = useSearch()

function handleSubmit() {
  if (query.value.trim()) {
    router.push({ name: 'search', query: { q: query.value.trim() } })
    hideSuggestions()
  }
}

function goToResult(item: MultiSearchResult) {
  if (item.media_type === MediaType.Person) router.push(`/person/${item.id}`)
  else if (item.media_type === MediaType.Movie) router.push(`/movie/${item.id}`)
  else router.push(`/tv/${item.id}`)
  clearSearch()
}

function getTitle(item: MultiSearchResult): string {
  if (isMovie(item)) return item.title
  if (isTvShow(item)) return item.name
  return item.name
}

function getYear(item: MultiSearchResult): string {
  if (isMovie(item) && item.release_date) return item.release_date.substring(0, 4)
  if (isTvShow(item) && item.first_air_date) return item.first_air_date.substring(0, 4)
  return ''
}

function getTypeLabel(type: MediaType): string {
  const labels: Record<MediaType, string> = {
    [MediaType.Movie]: 'Фильм',
    [MediaType.Tv]: 'Сериал',
    [MediaType.Person]: 'Актёр',
  }
  return labels[type]
}

function getPoster(item: MultiSearchResult): string {
  if ('poster_path' in item && item.poster_path) return posterUrl(item.poster_path)
  if ('profile_path' in item && item.profile_path) return posterUrl(item.profile_path)
  return '/no-poster.svg'
}

function handleBlur() {
  setTimeout(() => hideSuggestions(), 200)
}
</script>

<template>
  <div :class="$style.wrapper">
    <form @submit.prevent="handleSubmit" :class="$style.form">
      <svg
        :class="$style.icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
      <input
        v-model="query"
        :class="$style.input"
        type="text"
        placeholder="Поиск фильмов, сериалов..."
        @focus="showSuggestions = suggestions.length > 0"
        @blur="handleBlur"
      />
      <button
        v-if="query"
        type="button"
        :class="$style.clear"
        @click="clearSearch"
      >
        ✕
      </button>
    </form>

    <Transition name="fade">
      <div v-if="showSuggestions && suggestions.length" :class="$style.dropdown">
        <button
          v-for="item in suggestions"
          :key="`${item.media_type}-${item.id}`"
          :class="$style.suggestion"
          @mousedown.prevent="goToResult(item)"
        >
          <img
            :class="$style.poster"
            :src="getPoster(item)"
            :alt="getTitle(item)"
          />
          <div :class="$style.info">
            <span :class="$style.title">{{ getTitle(item) }}</span>
            <span :class="$style.meta">
              <span :class="$style.type">{{ getTypeLabel(item.media_type) }}</span>
              <span v-if="getYear(item)">{{ getYear(item) }}</span>
            </span>
          </div>
        </button>
        <button
          :class="$style.showAll"
          @mousedown.prevent="handleSubmit"
        >
          Показать все результаты
        </button>
      </div>
    </Transition>
  </div>
</template>

<style module lang="scss">
@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.wrapper {
  position: relative;
  width: 320px;
  max-width: 100%;
}

.form {
  position: relative;
  display: flex;
  align-items: center;
}

.icon {
  position: absolute;
  left: 12px;
  width: 18px;
  height: 18px;
  color: $text-muted;
  pointer-events: none;
}

.input {
  width: 100%;
  padding: 8px 36px 8px 38px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid $border-color;
  border-radius: 24px;
  color: $text-primary;
  font-size: $font-size-sm;
  font-family: $font-family;
  outline: none;
  transition: border-color $transition-fast;

  &::placeholder {
    color: $text-muted;
  }

  &:focus {
    border-color: $accent-blue;
    background: rgba(255, 255, 255, 0.08);
  }
}

.clear {
  @include btn-reset;
  position: absolute;
  right: 12px;
  color: $text-muted;
  font-size: 12px;

  &:hover {
    color: $text-primary;
  }
}

.dropdown {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  background: $bg-card;
  border: 1px solid $border-color;
  border-radius: $card-radius;
  box-shadow: $shadow-lg;
  overflow: hidden;
  z-index: $z-dropdown;
}

.suggestion {
  @include btn-reset;
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 10px 14px;
  text-align: left;
  transition: background $transition-fast;

  &:hover {
    background: rgba(255, 255, 255, 0.05);
  }
}

.poster {
  width: 36px;
  height: 54px;
  object-fit: cover;
  border-radius: 4px;
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.05);
}

.info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.title {
  @include text-truncate;
  font-size: $font-size-sm;
  color: $text-primary;
}

.meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: $font-size-xs;
  color: $text-muted;
}

.type {
  color: $accent-red;
}

.showAll {
  @include btn-reset;
  width: 100%;
  padding: 12px;
  text-align: center;
  color: $accent-red;
  font-size: $font-size-sm;
  font-weight: 600;
  border-top: 1px solid $border-color;
  transition: background $transition-fast;

  &:hover {
    background: rgba($accent-red, 0.1);
  }
}
</style>
