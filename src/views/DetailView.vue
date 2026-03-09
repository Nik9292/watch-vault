<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { movieApi } from '@/api/movieApi'
import { tvApi } from '@/api/tvApi'
import { MediaType } from '@/types'
import type { MovieDetail, TvShowDetail, Movie, TvShow } from '@/types'
import HeroDetail from '@/components/detail/HeroDetail.vue'
import TrailerModal from '@/components/detail/TrailerModal.vue'
import CastScroller from '@/components/detail/CastScroller.vue'
import SeasonsList from '@/components/detail/SeasonsList.vue'
import MovieGrid from '@/components/catalog/MovieGrid.vue'

const route = useRoute()
const item = ref<MovieDetail | TvShowDetail | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const activeTab = ref('cast')
const trailerVisible = ref(false)

const mediaType = computed<MediaType.Movie | MediaType.Tv>(() =>
  route.meta.mediaType === 'tv' ? MediaType.Tv : MediaType.Movie,
)

const videos = computed(() => item.value?.videos?.results || [])
const cast = computed(() => item.value?.credits?.cast || [])
const similar = computed(() => (item.value?.similar?.results || []) as (Movie | TvShow)[])
const seasons = computed(() =>
  mediaType.value === MediaType.Tv ? (item.value as TvShowDetail)?.seasons || [] : [],
)

const tabs = computed(() => {
  const list = [
    { key: 'trailer', label: 'Трейлер' },
    { key: 'cast', label: 'Актёры' },
    { key: 'similar', label: 'Похожие' },
  ]
  if (mediaType.value === MediaType.Tv) {
    list.push({ key: 'seasons', label: 'Сезоны' })
  }
  return list
})

async function fetchDetail() {
  const id = Number(route.params.id)
  if (!id) return

  loading.value = true
  error.value = null

  try {
    if (mediaType.value === MediaType.Movie) {
      const { data } = await movieApi.getDetails(id)
      item.value = data
    } else {
      const { data } = await tvApi.getDetails(id)
      item.value = data
    }
  } catch (err) {
    error.value = 'Не удалось загрузить информацию'
    console.error(err)
  } finally {
    loading.value = false
  }
}

watch(
  () => route.params.id,
  () => {
    fetchDetail()
    activeTab.value = 'cast'
    window.scrollTo({ top: 0 })
  },
  { immediate: true },
)
</script>

<template>
  <div :class="$style.page">
    <div v-if="loading" :class="$style.loading">
      <div :class="$style.spinner" />
    </div>

    <div v-else-if="error" :class="$style.error">
      {{ error }}
    </div>

    <template v-else-if="item">
      <HeroDetail :item="item" :media-type="mediaType" />

      <div :class="$style.content">
        <div :class="$style.tabs">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            :class="[$style.tab, { [$style.tabActive]: activeTab === tab.key }]"
            @click="activeTab = tab.key === 'trailer' ? (trailerVisible = true, activeTab) : tab.key"
          >
            {{ tab.label }}
          </button>
        </div>

        <div :class="$style.tabContent">
          <CastScroller v-if="activeTab === 'cast'" :cast="cast.slice(0, 20)" />

          <MovieGrid
            v-else-if="activeTab === 'similar'"
            :items="similar.slice(0, 12)"
            :loading="false"
          />

          <SeasonsList
            v-else-if="activeTab === 'seasons' && mediaType === 'tv'"
            :seasons="seasons"
            :status="(item as TvShowDetail).status"
          />
        </div>
      </div>

      <TrailerModal
        :videos="videos"
        :visible="trailerVisible"
        @close="trailerVisible = false"
      />
    </template>
  </div>
</template>

<style module lang="scss">
@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.page {
  min-height: calc(100vh - $header-height);
}

.loading {
  @include flex-center;
  min-height: 400px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(255, 255, 255, 0.1);
  border-top-color: $accent-red;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error {
  @include flex-center;
  min-height: 400px;
  color: $accent-red;
  font-size: $font-size-lg;
}

.content {
  @include container;
  padding-top: 32px;
  padding-bottom: 48px;
}

.tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 24px;
  border-bottom: 1px solid $border-color;
  overflow-x: auto;
}

.tab {
  @include btn-reset;
  padding: 12px 20px;
  font-size: $font-size-sm;
  font-weight: 600;
  color: $text-muted;
  border-bottom: 2px solid transparent;
  transition: all $transition-fast;
  white-space: nowrap;

  &:hover {
    color: $text-primary;
  }
}

.tabActive {
  color: $accent-red;
  border-bottom-color: $accent-red;
}

.tabContent {
  min-height: 200px;
}
</style>
