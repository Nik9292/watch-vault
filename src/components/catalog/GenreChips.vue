<script setup lang="ts">
import type { Genre } from '@/types'

defineProps<{ genres: Genre[]; selected: number[] }>()
const emit = defineEmits<{ toggle: [id: number] }>()
</script>

<template>
  <div :class="$style.chips">
    <button
      v-for="genre in genres" :key="genre.id"
      :class="[$style.chip, { [$style.active]: selected.includes(genre.id) }]"
      @click="emit('toggle', genre.id)"
    >{{ genre.name }}</button>
  </div>
</template>

<style module lang="scss">
@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  @include btn-reset;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: $font-size-xs;
  color: $text-secondary;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid $border-color;
  transition: all $transition-fast;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    color: $text-primary;
  }
}

.active {
  background: rgba($accent-red, 0.15);
  border-color: $accent-red;
  color: $accent-red;
}
</style>
