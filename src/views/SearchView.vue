<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import axiosInstance from '@/api/axiosInstance'
import { MediaType, isMovie, isTvShow, isPerson } from '@/types'
import type { ApiResponse, MultiSearchResult, Movie, TvShow, Person } from '@/types'
import MovieGrid from '@/components/catalog/MovieGrid.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import PaginationControls from '@/components/common/PaginationControls.vue'

const route = useRoute()
const results = ref<MultiSearchResult[]>([])
const loading = ref(false)
const page = ref(1)
const totalPages = ref(1)
const activeTab = ref<'all' | 'movie' | 'tv' | 'person'>('all')

const query = computed(() => String(route.query.q || ''))

const movies = computed(() =>
  results.value.filter((r): r is Movie & { media_type: MediaType.Movie } => isMovie(r)),
)
const tvShows = computed(() =>
  results.value.filter((r): r is TvShow & { media_type: MediaType.Tv } => isTvShow(r)),
)
const people = computed(() =>
  results.value.filter((r): r is Person & { media_type: MediaType.Person } => isPerson(r)),
)

const filteredItems = computed(() => {
  if (activeTab.value === 'movie') return movies.value
  if (activeTab.value === 'tv') return tvShows.value
  if (activeTab.value === 'person') return []
  return [...movies.value, ...tvShows.value] as (Movie | TvShow)[]
})

const tabs = computed(() => [
  { key: 'all' as const, label: 'Все', count: movies.value.length + tvShows.value.length },
  { key: 'movie' as const, label: 'Фильмы', count: movies.value.length },
  { key: 'tv' as const, label: 'Сериалы', count: tvShows.value.length },
  { key: 'person' as const, label: 'Актёры', count: people.value.length },
])

async function search() {
  if (!query.value) return

  loading.value = true
  try {
    const { data } = await axiosInstance.get<ApiResponse<MultiSearchResult>>('/search/multi', {
      params: { query: query.value, page: page.value },
    })
    results.value = data.results
    totalPages.value = Math.min(data.total_pages, 500)
  } catch (error) {
    console.error('Search failed:', error)
  } finally {
    loading.value = false
  }
}

function goToPage(newPage: number) {
  page.value = newPage
  search()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

watch(query, () => {
  page.value = 1
  search()
  activeTab.value = 'all'
}, { immediate: true })
</script>

<template>
  <div :class="$style.page">
    <div :class="$style.container">
      <h1 :class="$style.title">
        Результаты поиска: <span :class="$style.query">{{ query }}</span>
      </h1>

      <div :class="$style.tabs">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          :class="[$style.tab, { [$style.tabActive]: activeTab === tab.key }]"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
          <span :class="$style.count">{{ tab.count }}</span>
        </button>
      </div>

      <div v-if="loading" :class="$style.loading">
        <div :class="$style.spinner" />
      </div>

      <template v-else>
        <!-- People tab -->
        <div v-if="activeTab === 'person'" :class="$style.peopleGrid">
          <router-link
            v-for="person in people"
            :key="person.id"
            :to="`/person/${person.id}`"
            :class="$style.personCard"
          >
            <img
              :src="person.profile_path
                ? `https://image.tmdb.org/t/p/w185${person.profile_path}`
                : '/no-avatar.svg'"
              :alt="person.name"
              :class="$style.personPhoto"
            />
            <div :class="$style.personName">{{ person.name }}</div>
            <div :class="$style.personDept">{{ person.known_for_department }}</div>
          </router-link>
        </div>

        <!-- Movies/TV tab -->
        <MovieGrid
          v-else-if="filteredItems.length"
          :items="filteredItems"
          :loading="false"
        />

        <EmptyState
          v-else
          title="Ничего не найдено"
          description="Попробуйте изменить поисковый запрос"
        />

        <PaginationControls
          :current-page="page"
          :total-pages="totalPages"
          @update:page="goToPage"
        />
      </template>
    </div>
  </div>
</template>

<style module lang="scss">
@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.page {
  min-height: calc(100vh - $header-height);
}

.container {
  @include container;
  padding-top: 32px;
  padding-bottom: 48px;
}

.title {
  font-size: $font-size-2xl;
  color: $text-primary;
  margin: 0 0 24px;
  font-weight: 700;
}

.query {
  color: $accent-red;
}

.tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 24px;
  border-bottom: 1px solid $border-color;
}

.tab {
  @include btn-reset;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 16px;
  font-size: $font-size-sm;
  font-weight: 600;
  color: $text-muted;
  border-bottom: 2px solid transparent;
  transition: all $transition-fast;

  &:hover { color: $text-primary; }
}

.tabActive {
  color: $accent-red;
  border-bottom-color: $accent-red;
}

.count {
  padding: 1px 6px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  font-size: $font-size-xs;
}

.loading {
  @include flex-center;
  padding: 64px;
}

.spinner {
  width: 36px;
  height: 36px;
  border: 3px solid rgba(255, 255, 255, 0.1);
  border-top-color: $accent-red;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.peopleGrid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 20px;
}

.personCard {
  text-align: center;
  text-decoration: none;
  transition: transform $transition-fast;

  &:hover { transform: translateY(-4px); }
}

.personPhoto {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 8px;
  background: rgba(255, 255, 255, 0.05);
}

.personName {
  font-size: $font-size-sm;
  font-weight: 600;
  color: $text-primary;
  @include text-truncate;
}

.personDept {
  font-size: $font-size-xs;
  color: $text-muted;
}
</style>
