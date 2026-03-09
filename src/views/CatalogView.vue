<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { movieApi } from '@/api/movieApi'
import { tvApi } from '@/api/tvApi'
import { useFilters } from '@/composables/useFilters'
import { useGenresStore } from '@/stores/useGenresStore'
import type { Movie, TvShow } from '@/types'
import FilterSidebar from '@/components/catalog/FilterSidebar.vue'
import MovieGrid from '@/components/catalog/MovieGrid.vue'
import PaginationControls from '@/components/common/PaginationControls.vue'

const route = useRoute()
const genresStore = useGenresStore()
const { filters, resetFilters, toggleGenre, toDiscoverParams, toTvDiscoverParams } = useFilters()

const items = ref<(Movie | TvShow)[]>([])
const page = ref(1)
const totalPages = ref(1)
const loading = ref(false)
const sidebarVisible = ref(false)

const catalogType = computed(() => (route.meta.catalogType as string) || 'movie')

const pageTitle = computed(() => {
  const titles: Record<string, string> = {
    movie: 'Фильмы',
    tv: 'Сериалы',
    animation: 'Мультфильмы',
    documentary: 'Документалки',
  }
  return titles[catalogType.value] || 'Каталог'
})

let abortController: AbortController | null = null

async function fetchItems() {
  if (loading.value) return

  if (abortController) abortController.abort()
  abortController = new AbortController()

  loading.value = true

  try {
    let params: Record<string, unknown> = { page: page.value }

    if (catalogType.value === 'tv') {
      params = { ...params, ...toTvDiscoverParams() }
      const { data } = await tvApi.discover(params, abortController.signal)
      items.value = data.results
      totalPages.value = Math.min(data.total_pages, 500)
    } else {
      params = { ...params, ...toDiscoverParams() }

      if (catalogType.value === 'animation') {
        params.with_genres = params.with_genres
          ? `${params.with_genres},16`
          : '16'
      } else if (catalogType.value === 'documentary') {
        params.with_genres = params.with_genres
          ? `${params.with_genres},99`
          : '99'
      }

      const { data } = await movieApi.discover(params, abortController.signal)
      items.value = data.results
      totalPages.value = Math.min(data.total_pages, 500)
    }
  } catch (error) {
    if (!(error instanceof DOMException && error.name === 'AbortError')) {
      console.error('Failed to fetch catalog:', error)
    }
  } finally {
    loading.value = false
  }
}

function goToPage(newPage: number) {
  page.value = newPage
  fetchItems()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Re-fetch on filter change
watch(
  () => ({ ...filters }),
  () => {
    page.value = 1
    fetchItems()
  },
  { deep: true },
)

// Re-fetch when catalog type changes
watch(catalogType, () => {
  resetFilters()
  page.value = 1
  fetchItems()
})

onMounted(async () => {
  await genresStore.fetchGenres()
  await fetchItems()
})
</script>

<template>
  <div :class="$style.page">
    <div :class="$style.container">
      <div :class="$style.topBar">
        <h1 :class="$style.title">{{ pageTitle }}</h1>
        <button :class="$style.filterToggle" @click="sidebarVisible = !sidebarVisible">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <line x1="4" y1="6" x2="20" y2="6" />
            <line x1="4" y1="12" x2="16" y2="12" />
            <line x1="4" y1="18" x2="12" y2="18" />
          </svg>
          Фильтры
        </button>
      </div>

      <div :class="$style.layout">
        <FilterSidebar
          :filters="filters"
          :catalog-type="catalogType"
          :visible="sidebarVisible"
          @toggle-genre="toggleGenre"
          @update:year-from="filters.yearFrom = $event"
          @update:year-to="filters.yearTo = $event"
          @update:rating-from="filters.ratingFrom = $event"
          @update:rating-to="filters.ratingTo = $event"
          @update:sort-by="filters.sortBy = $event"
          @update:country="filters.country = $event"
          @reset="resetFilters"
          @close="sidebarVisible = false"
        />

        <div :class="$style.main">
          <MovieGrid
            :items="items"
            :loading="loading"
            :skeleton-count="8"
          />

          <div v-if="!loading && items.length === 0" :class="$style.empty">
            Ничего не найдено. Попробуйте изменить фильтры.
          </div>

          <PaginationControls
            :current-page="page"
            :total-pages="totalPages"
            @update:page="goToPage"
          />
        </div>
      </div>
    </div>

    <Transition name="fade">
      <div v-if="sidebarVisible" :class="$style.overlay" @click="sidebarVisible = false" />
    </Transition>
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
  padding-top: 24px;
  padding-bottom: 48px;
}

.topBar {
  @include flex-between;
  margin-bottom: 24px;
}

.title {
  font-size: $font-size-2xl;
  font-weight: 700;
  color: $text-primary;
  margin: 0;
}

.filterToggle {
  @include btn-reset;
  display: none;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid $border-color;
  border-radius: $radius-md;
  color: $text-secondary;
  font-size: $font-size-sm;

  @include respond-to('tablet-down') {
    display: flex;
  }
}

.layout {
  display: flex;
  gap: 32px;
}

.main {
  flex: 1;
  min-width: 0;
}

.empty {
  @include flex-center;
  padding: 48px;
  color: $text-muted;
  font-size: $font-size-base;
}

.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: $z-overlay;
}
</style>
