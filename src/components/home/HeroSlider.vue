<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { backdropUrl, isMovie, MediaType } from '@/types'
import type { Movie, TvShow } from '@/types'

const props = defineProps<{ items: (Movie | TvShow)[] }>()
const router = useRouter()
const currentIndex = ref(0)
let interval: ReturnType<typeof setInterval> | null = null

function getTitle(item: Movie | TvShow): string { return isMovie(item) ? item.title : item.name }
function getRating(item: Movie | TvShow): string { return item.vote_average.toFixed(1) }
function getMediaType(item: Movie | TvShow): MediaType { return isMovie(item) ? MediaType.Movie : MediaType.Tv }
function goToDetail(item: Movie | TvShow) { router.push(`/${getMediaType(item)}/${item.id}`) }

function goToSlide(index: number) { currentIndex.value = index; resetInterval() }
function resetInterval() {
  if (interval) clearInterval(interval)
  interval = setInterval(() => { currentIndex.value = (currentIndex.value + 1) % props.items.length }, 6000)
}

onMounted(() => { if (props.items.length > 1) resetInterval() })
onUnmounted(() => { if (interval) clearInterval(interval) })
</script>

<template>
  <div
    v-if="items.length"
    :class="$style.slider"
  >
    <TransitionGroup name="hero-slide">
      <div
        v-for="(item, index) in items"
        v-show="index === currentIndex"
        :key="item.id"
        :class="$style.slide"
      >
        <div
          :class="$style.backdrop"
          :style="{ backgroundImage: `url(${backdropUrl(item.backdrop_path, 'original')})` }"
        />
        <div :class="$style.gradient" />
        <div :class="$style.content">
          <h2 :class="$style.title">{{ getTitle(item) }}</h2>
          <div :class="$style.meta">
            <span :class="$style.rating">
              <svg
                viewBox="0 0 24 24"
                fill="#FFC107"
                width="18"
                height="18"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              {{ getRating(item) }}
            </span>
          </div>
          <p :class="$style.overview">{{ item.overview }}</p>
          <button
            :class="$style.detailBtn"
            @click="goToDetail(item)"
          >
            Подробнее
          </button>
        </div>
      </div>
    </TransitionGroup>
    <div :class="$style.dots">
      <button
        v-for="(_, index) in items"
        :key="index"
        :class="[$style.dot, { [$style.dotActive]: index === currentIndex }]"
        @click="goToSlide(index)"
      />
    </div>
  </div>
</template>

<style module lang="scss">
@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.slider {
  position: relative;
  height: 550px;
  overflow: hidden;

  @include respond-to('mobile') {
    height: 400px;
  }
}

.slide {
  position: absolute;
  inset: 0;
}

.backdrop {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
}

.gradient {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, $bg-primary 0%, rgba($bg-primary, 0.85) 25%, rgba($bg-primary, 0.4) 60%, rgba($bg-primary, 0.2) 100%);
}

.content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  height: 100%;
  padding-bottom: 60px;
  max-width: 600px;
  padding-left: 48px;

  @include respond-to('mobile') {
    padding-left: 16px;
    padding-bottom: 50px;
  }
}

.title {
  font-size: $font-size-4xl;
  font-weight: 800;
  color: $text-primary;
  margin: 0 0 10px;
  line-height: 1.1;

  @include respond-to('mobile') {
    font-size: $font-size-2xl;
  }
}

.meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.rating {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: $font-size-base;
  font-weight: 700;
  color: $text-primary;
}

.overview {
  font-size: $font-size-sm;
  color: $text-secondary;
  line-height: 1.6;
  margin: 0 0 20px;
  @include text-truncate(3);
}

.detailBtn {
  @include btn-reset;
  width: fit-content;
  padding: 12px 28px;
  background: $accent-red;
  color: white;
  border-radius: 24px;
  font-size: $font-size-sm;
  font-weight: 600;
  transition: background $transition-fast, transform $transition-fast;

  &:hover {
    background: #d13050;
    transform: translateY(-2px);
  }
}

.dots {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  z-index: 2;
}

.dot {
  @include btn-reset;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  transition: all $transition-fast;

  &:hover {
    background: rgba(255, 255, 255, 0.5);
  }
}

.dotActive {
  background: $accent-red;
  width: 28px;
  border-radius: 5px;
}
</style>

<style>
.hero-slide-enter-active { transition: opacity 0.8s ease; }
.hero-slide-leave-active { transition: opacity 0.5s ease; }
.hero-slide-enter-from, .hero-slide-leave-to { opacity: 0; }
</style>
