<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { profileUrl } from '@/types'
import type { CastMember } from '@/types'

defineProps<{ cast: CastMember[] }>()
const router = useRouter()
const scrollContainer = ref<HTMLElement | null>(null)

function scrollBy(dir: number) { scrollContainer.value?.scrollBy({ left: dir * 300, behavior: 'smooth' }) }
function goToPerson(id: number) { router.push(`/person/${id}`) }
</script>

<template>
  <div :class="$style.wrapper">
    <button
      :class="[$style.arrow, $style.arrowLeft]"
      @click="scrollBy(-1)"
    >
      ‹
    </button>
    <div
      ref="scrollContainer"
      :class="$style.scroller"
    >
      <div
        v-for="member in cast"
        :key="member.id"
        :class="$style.card"
        @click="goToPerson(member.id)"
      >
        <img
          :src="profileUrl(member.profile_path)"
          :alt="member.name"
          :class="$style.photo"
        />
        <div :class="$style.name">{{ member.name }}</div>
        <div :class="$style.character">{{ member.character }}</div>
      </div>
    </div>
    <button
      :class="[$style.arrow, $style.arrowRight]"
      @click="scrollBy(1)"
    >
      ›
    </button>
  </div>
</template>

<style module lang="scss">
@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.wrapper {
  position: relative;
}

.scroller {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  padding: 8px 0 16px;
  @include custom-scrollbar;
  scroll-behavior: smooth;
}

.card {
  flex-shrink: 0;
  width: 130px;
  text-align: center;
  cursor: pointer;
  transition: transform $transition-fast;

  &:hover {
    transform: translateY(-4px);
  }
}

.photo {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 8px;
  background: rgba(255, 255, 255, 0.05);
}

.name {
  font-size: $font-size-sm;
  font-weight: 600;
  color: $text-primary;
  @include text-truncate;
}

.character {
  font-size: $font-size-xs;
  color: $text-muted;
  @include text-truncate;
}

.arrow {
  @include btn-reset;
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;
  width: 36px;
  height: 36px;
  @include flex-center;
  background: rgba($bg-card, 0.9);
  border: 1px solid $border-color;
  border-radius: 50%;
  color: $text-primary;
  font-size: 24px;

  &:hover {
    background: $bg-card;
  }
}

.arrowLeft {
  left: -12px;
}

.arrowRight {
  right: -12px;
}
</style>
