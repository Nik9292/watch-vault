<script setup lang="ts">
import { ref } from 'vue'
import type { Movie, TvShow } from '@/types'
import MovieCard from '@/components/catalog/MovieCard.vue'

defineProps<{ title: string; items: (Movie | TvShow)[]; loading?: boolean }>()
const scrollContainer = ref<HTMLElement | null>(null)
function scrollBy(dir: number) { scrollContainer.value?.scrollBy({ left: dir * 400, behavior: 'smooth' }) }
</script>

<template>
  <section :class="$style.section">
    <div :class="$style.header">
      <h2 :class="$style.title">{{ title }}</h2>
      <div :class="$style.arrows">
        <button :class="$style.arrow" @click="scrollBy(-1)">‹</button>
        <button :class="$style.arrow" @click="scrollBy(1)">›</button>
      </div>
    </div>
    <div ref="scrollContainer" :class="$style.scroller">
      <div
        v-if="loading"
        v-for="n in 6"
        :key="n"
        :class="$style.skeletonCard"
      >
        <div :class="$style.skeletonPoster" />
      </div>
      <template v-else>
        <div
          v-for="item in items"
          :key="item.id"
          :class="$style.cardWrap"
        >
          <MovieCard :item="item" />
        </div>
      </template>
    </div>
  </section>
</template>

<style module lang="scss">
@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.section {
  padding: 32px 0;
}

.header {
  @include flex-between;
  padding: 0 48px;
  margin-bottom: 16px;

  @include respond-to('mobile') {
    padding: 0 16px;
  }
}

.title {
  font-size: $font-size-xl;
  font-weight: 700;
  color: $text-primary;
  margin: 0;
}

.arrows {
  display: flex;
  gap: 8px;
}

.arrow {
  @include btn-reset;
  @include flex-center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid $border-color;
  color: $text-primary;
  font-size: 20px;

  &:hover {
    background: rgba(255, 255, 255, 0.12);
  }
}

.scroller {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  padding: 0 48px 16px;
  scroll-behavior: smooth;
  @include custom-scrollbar;

  @include respond-to('mobile') {
    padding: 0 16px 16px;
    gap: 12px;
  }
}

.cardWrap {
  flex-shrink: 0;
  width: 180px;

  @include respond-to('mobile') {
    width: 140px;
  }
}

.skeletonCard {
  flex-shrink: 0;
  width: 180px;
  border-radius: $card-radius;
  overflow: hidden;
  background: $bg-card;
}

.skeletonPoster {
  aspect-ratio: 2 / 3;
  @include skeleton-pulse;
}
</style>
