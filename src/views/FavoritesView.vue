<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useFavoritesStore } from '@/stores/useFavoritesStore'
import { posterUrl, MediaType } from '@/types'
import type { UserMediaAction } from '@/types'
import EmptyState from '@/components/common/EmptyState.vue'
import PaginationControls from '@/components/common/PaginationControls.vue'

const store = useFavoritesStore()
const activeTab = ref<'likes' | 'favorites' | 'watched'>('likes')
const filterType = ref<'' | MediaType.Movie | MediaType.Tv>('')
const page = ref(1)
const perPage = 20

const tabs = [
  { key: 'likes' as const, label: 'Нравится', icon: '❤️' },
  { key: 'favorites' as const, label: 'Избранное', icon: '🔖' },
  { key: 'watched' as const, label: 'Просмотрено', icon: '👁' },
]

const currentList = computed(() => {
  let list: UserMediaAction[]
  if (activeTab.value === 'likes') list = store.likes
  else if (activeTab.value === 'favorites') list = store.favorites
  else list = store.watched

  if (filterType.value) {
    list = store.getItemsByType(list, filterType.value as MediaType.Movie | MediaType.Tv)
  }
  return list
})

const totalPages = computed(() => Math.ceil(currentList.value.length / perPage) || 1)

const paginatedList = computed(() => {
  const start = (page.value - 1) * perPage
  return currentList.value.slice(start, start + perPage)
})

function goToPage(newPage: number) {
  page.value = newPage
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

watch([activeTab, filterType], () => {
  page.value = 1
})

function getRating(id: number): number | null {
  return store.getUserRating(id)
}

function getDetailPath(item: UserMediaAction): string {
  return `/${item.mediaType}/${item.id}`
}
</script>

<template>
  <div :class="$style.page">
    <div :class="$style.container">
      <h1 :class="$style.title">Моя коллекция</h1>

      <div :class="$style.tabs">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          :class="[$style.tab, { [$style.tabActive]: activeTab === tab.key }]"
          @click="activeTab = tab.key"
        >
          <span>{{ tab.icon }}</span>
          {{ tab.label }}
        </button>
      </div>

      <div :class="$style.filters">
        <button
          :class="[$style.filterBtn, { [$style.filterActive]: filterType === '' }]"
          @click="filterType = ''"
        >
          Все
        </button>
        <button
          :class="[$style.filterBtn, { [$style.filterActive]: filterType === 'movie' }]"
          @click="filterType = MediaType.Movie"
        >
          Фильмы
        </button>
        <button
          :class="[$style.filterBtn, { [$style.filterActive]: filterType === 'tv' }]"
          @click="filterType = MediaType.Tv"
        >
          Сериалы
        </button>
      </div>

      <div v-if="currentList.length" :class="$style.grid">
        <router-link
          v-for="item in paginatedList"
          :key="`${item.mediaType}-${item.id}`"
          :to="getDetailPath(item)"
          :class="$style.card"
        >
          <div :class="$style.posterWrap">
            <img
              :src="posterUrl(item.posterPath)"
              :alt="item.title"
              :class="$style.poster"
            />
            <div v-if="getRating(item.id) !== null" :class="$style.userRating">
              ★ {{ getRating(item.id) }}
            </div>
          </div>
          <div :class="$style.cardTitle">{{ item.title }}</div>
          <div :class="$style.cardType">
            {{ item.mediaType === 'movie' ? 'Фильм' : 'Сериал' }}
          </div>
        </router-link>
      </div>

      <PaginationControls
        v-if="currentList.length"
        :current-page="page"
        :total-pages="totalPages"
        @update:page="goToPage"
      />

      <EmptyState
        v-else
        title="Пока пусто"
        description="Добавляйте фильмы и сериалы, чтобы они появились здесь"
        action-label="Перейти в каталог"
        action-to="/movies"
      />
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
  font-weight: 700;
  color: $text-primary;
  margin: 0 0 24px;
}

.tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 20px;
  border-bottom: 1px solid $border-color;
}

.tab {
  @include btn-reset;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 20px;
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

.filters {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
}

.filterBtn {
  @include btn-reset;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: $font-size-xs;
  color: $text-secondary;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid $border-color;
  transition: all $transition-fast;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
}

.filterActive {
  background: rgba($accent-red, 0.15);
  border-color: $accent-red;
  color: $accent-red;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 24px;

  @include respond-to('mobile') {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
}

.card {
  text-decoration: none;
  border-radius: $card-radius;
  overflow: hidden;
  background: $bg-card;
  @include card-hover;
}

.posterWrap {
  position: relative;
  aspect-ratio: 2 / 3;
}

.poster {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.userRating {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 2px 10px;
  background: $accent-red;
  border-radius: 6px;
  font-size: $font-size-xs;
  font-weight: 700;
  color: white;
}

.cardTitle {
  padding: 10px 12px 2px;
  font-size: $font-size-sm;
  font-weight: 600;
  color: $text-primary;
  @include text-truncate;
}

.cardType {
  padding: 0 12px 10px;
  font-size: $font-size-xs;
  color: $text-muted;
}
</style>
