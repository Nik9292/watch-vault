<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useFavoritesStore } from '@/stores/useFavoritesStore'
import { movieApi } from '@/api/movieApi'
import { tvApi } from '@/api/tvApi'
import { MediaType, posterUrl } from '@/types'
import type { Movie, TvShow } from '@/types'
import MovieGrid from '@/components/catalog/MovieGrid.vue'
import EmptyState from '@/components/common/EmptyState.vue'

interface RecommendedItem {
  item: Movie | TvShow
  reasons: string[]
  count: number
}

const store = useFavoritesStore()
const recommendations = ref<RecommendedItem[]>([])
const loading = ref(false)

onMounted(async () => {
  if (store.likes.length === 0) return

  loading.value = true

  try {
    const likedIds = new Set(store.likes.map((l) => l.id))
    const recMap = new Map<number, RecommendedItem>()

    // Fetch recommendations for each liked item (max 10 to limit API calls)
    const likesToProcess = store.likes.slice(0, 10)
    const promises = likesToProcess.map(async (liked) => {
      try {
        let results: (Movie | TvShow)[]
        if (liked.mediaType === MediaType.Movie) {
          const { data } = await movieApi.getRecommendations(liked.id)
          results = data.results
        } else {
          const { data } = await tvApi.getRecommendations(liked.id)
          results = data.results
        }

        results.forEach((rec) => {
          if (likedIds.has(rec.id)) return

          const existing = recMap.get(rec.id)
          if (existing) {
            existing.count++
            existing.reasons.push(liked.title)
          } else {
            recMap.set(rec.id, {
              item: rec,
              reasons: [liked.title],
              count: 1,
            })
          }
        })
      } catch {
        // Skip failed requests
      }
    })

    await Promise.all(promises)

    // Sort by recommendation frequency
    recommendations.value = Array.from(recMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 40)
  } catch (error) {
    console.error('Failed to load recommendations:', error)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div :class="$style.page">
    <div :class="$style.container">
      <h1 :class="$style.title">Рекомендации</h1>
      <p :class="$style.subtitle">На основе фильмов, которые вам понравились</p>

      <div v-if="loading" :class="$style.loading">
        <div :class="$style.spinner" />
        <p>Подбираем рекомендации...</p>
      </div>

      <EmptyState
        v-else-if="store.likes.length === 0"
        title="Нет лайков"
        description="Поставьте лайки фильмам, чтобы получить персональные рекомендации"
        action-label="Перейти в каталог"
        action-to="/movies"
      />

      <div v-else-if="recommendations.length" :class="$style.grid">
        <div v-for="rec in recommendations" :key="rec.item.id" :class="$style.recCard">
          <router-link
            :to="`/${'title' in rec.item ? 'movie' : 'tv'}/${rec.item.id}`"
            :class="$style.cardLink"
          >
            <div :class="$style.posterWrap">
              <img
                :src="posterUrl(rec.item.poster_path)"
                :alt="'title' in rec.item ? rec.item.title : rec.item.name"
                :class="$style.poster"
              />
              <div :class="$style.ratingBadge">
                {{ rec.item.vote_average.toFixed(1) }}
              </div>
            </div>
            <div :class="$style.cardTitle">
              {{ 'title' in rec.item ? rec.item.title : rec.item.name }}
            </div>
          </router-link>
          <div :class="$style.reason">
            Потому что вам понравился: {{ rec.reasons[0] }}
          </div>
        </div>
      </div>

      <EmptyState
        v-else
        title="Рекомендации не найдены"
        description="Попробуйте поставить лайки ещё нескольким фильмам"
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
  margin: 0 0 4px;
}

.subtitle {
  font-size: $font-size-sm;
  color: $text-muted;
  margin: 0 0 32px;
}

.loading {
  @include flex-center;
  flex-direction: column;
  gap: 16px;
  padding: 64px;
  color: $text-muted;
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

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 24px;

  @include respond-to('mobile') {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
}

.recCard {
  display: flex;
  flex-direction: column;
}

.cardLink {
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

.ratingBadge {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 2px 8px;
  background: #4CAF50;
  border-radius: 6px;
  font-size: $font-size-xs;
  font-weight: 700;
  color: white;
}

.cardTitle {
  padding: 10px 12px;
  font-size: $font-size-sm;
  font-weight: 600;
  color: $text-primary;
  @include text-truncate;
}

.reason {
  padding: 6px 4px 0;
  font-size: 11px;
  color: $text-muted;
  font-style: italic;
  @include text-truncate(2);
}
</style>
