<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { posterUrl, isMovie, MediaType } from '@/types'
import type { Movie, TvShow } from '@/types'
import { useFavorites } from '@/composables/useFavorites'

const props = defineProps<{ item: Movie | TvShow }>()

const router = useRouter()
const { isLiked, isFavorite, toggleLike, toggleFavorite } = useFavorites()

const title = computed(() => isMovie(props.item) ? props.item.title : props.item.name)
const year = computed(() => {
  const date = isMovie(props.item) ? props.item.release_date : props.item.first_air_date
  return date ? date.substring(0, 4) : ''
})
const rating = computed(() => props.item.vote_average.toFixed(1))
const ratingColor = computed(() => {
  const r = props.item.vote_average
  if (r >= 7) return '#4CAF50'
  if (r >= 5) return '#FFC107'
  return '#E94560'
})
const mediaType = computed(() => isMovie(props.item) ? MediaType.Movie : MediaType.Tv)

function goToDetail() {
  router.push(`/${mediaType.value}/${props.item.id}`)
}
</script>

<template>
  <div
    :class="$style.card"
    @click="goToDetail"
  >
    <div :class="$style.posterWrap">
      <img
        v-lazy-img="posterUrl(item.poster_path)"
        :alt="title"
        :class="$style.poster"
      />
      <div
        :class="$style.ratingBadge"
        :style="{ background: ratingColor }"
      >
        {{ rating }}
      </div>
      <div :class="$style.overlay">
        <slot name="actions">
          <div :class="$style.actions">
            <button
              :class="[$style.actionBtn, { [$style.activeAction]: isLiked(item.id) }]"
              title="Нравится"
              @click.stop="toggleLike(item)"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </button>
            <button
              :class="[$style.actionBtn, { [$style.activeAction]: isFavorite(item.id) }]"
              title="В избранное"
              @click.stop="toggleFavorite(item)"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
              </svg>
            </button>
          </div>
        </slot>
      </div>
    </div>
    <div :class="$style.content">
      <h3 :class="$style.title">{{ title }}</h3>
      <div :class="$style.meta">
        <span>{{ year }}</span>
        <span v-if="mediaType === 'tv'" :class="$style.badge">Сериал</span>
      </div>
    </div>
  </div>
</template>

<style module lang="scss">
@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.card {
  border-radius: $card-radius;
  overflow: hidden;
  background: $bg-card;
  cursor: pointer;
  @include card-hover;
}

.posterWrap {
  position: relative;
  aspect-ratio: 2 / 3;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.03);
}

.poster {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity $transition-base;

  &:global(.loaded) {
    opacity: 1;
  }
}

.ratingBadge {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: $font-size-xs;
  font-weight: 700;
  color: white;
  z-index: 2;
}

.overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 16px;
  opacity: 0;
  transition: opacity $transition-base;

  .card:hover & {
    opacity: 1;
  }
}

.actions {
  display: flex;
  gap: 12px;
}

.actionBtn {
  @include btn-reset;
  @include flex-center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  color: white;
  transition: background $transition-fast, transform $transition-fast, color $transition-fast;

  &:hover {
    background: rgba(255, 255, 255, 0.25);
    transform: scale(1.1);
  }
}

.activeAction {
  color: $accent-red;
  background: rgba($accent-red, 0.2);
}

.content {
  padding: 12px;
}

.title {
  @include text-truncate;
  font-size: $font-size-sm;
  font-weight: 600;
  color: $text-primary;
  margin: 0 0 4px;
}

.meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: $font-size-xs;
  color: $text-muted;
}

.badge {
  padding: 1px 6px;
  background: rgba($accent-blue, 0.3);
  border-radius: 4px;
  font-size: 10px;
  color: #4a7db8;
}
</style>
