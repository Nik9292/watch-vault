<script setup lang="ts">
import type { Movie, TvShow } from '@/types'
import MovieCard from './MovieCard.vue'
import SkeletonCard from '@/components/common/SkeletonCard.vue'

defineProps<{
  items: (Movie | TvShow)[]
  loading?: boolean
  skeletonCount?: number
}>()
</script>

<template>
  <div :class="$style.grid">
    <TransitionGroup name="card">
      <MovieCard v-for="item in items" :key="item.id" :item="item" />
    </TransitionGroup>
    <template v-if="loading">
      <SkeletonCard v-for="n in (skeletonCount || 8)" :key="`sk-${n}`" />
    </template>
    <slot name="sentinel" />
  </div>
</template>

<style module lang="scss">
@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 24px;
  @include respond-to('tablet') {
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 16px;
  }

  @include respond-to('mobile') {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
}
</style>

<style>
.card-enter-active { transition: all 0.3s ease; }
.card-leave-active { transition: all 0.2s ease; }
.card-enter-from { opacity: 0; transform: translateY(20px); }
.card-leave-to { opacity: 0; transform: scale(0.95); }
</style>
