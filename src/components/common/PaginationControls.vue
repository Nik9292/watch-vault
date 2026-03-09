<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  currentPage: number
  totalPages: number
}>()

const emit = defineEmits<{
  'update:page': [page: number]
}>()

const visiblePages = computed(() => {
  const total = props.totalPages
  const current = props.currentPage
  const pages: (number | '...')[] = []

  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i)
    return pages
  }

  pages.push(1)

  if (current > 3) {
    pages.push('...')
  }

  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }

  if (current < total - 2) {
    pages.push('...')
  }

  pages.push(total)

  return pages
})

function goToPage(page: number) {
  if (page < 1 || page > props.totalPages || page === props.currentPage) return
  emit('update:page', page)
}
</script>

<template>
  <nav
    v-if="totalPages > 1"
    :class="$style.pagination"
  >
    <button
      :class="[$style.btn, $style.arrow]"
      :disabled="currentPage === 1"
      @click="goToPage(currentPage - 1)"
    >
      ‹ Назад
    </button>

    <div :class="$style.pages">
      <template
        v-for="(page, index) in visiblePages"
        :key="index"
      >
        <span
          v-if="page === '...'"
          :class="$style.ellipsis"
        >
          ...
        </span>
        <button
          v-else
          :class="[$style.btn, $style.pageBtn, { [$style.active]: page === currentPage }]"
          @click="goToPage(page)"
        >
          {{ page }}
        </button>
      </template>
    </div>

    <button
      :class="[$style.btn, $style.arrow]"
      :disabled="currentPage === totalPages"
      @click="goToPage(currentPage + 1)"
    >
      Вперёд ›
    </button>
  </nav>
</template>

<style module lang="scss">
@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 32px 0 16px;

  @include respond-to('mobile') {
    gap: 4px;
  }
}

.btn {
  @include btn-reset;
  padding: 8px 14px;
  border-radius: $radius-md;
  font-size: $font-size-sm;
  color: $text-secondary;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid $border-color;
  transition: all $transition-fast;

  &:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.1);
    color: $text-primary;
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
}

.arrow {
  @include respond-to('mobile') {
    padding: 8px 10px;
    font-size: $font-size-xs;
  }
}

.pages {
  display: flex;
  align-items: center;
  gap: 4px;
}

.pageBtn {
  min-width: 40px;
  text-align: center;
  padding: 8px 4px;

  @include respond-to('mobile') {
    min-width: 34px;
    font-size: $font-size-xs;
  }
}

.active {
  background: $accent-red;
  border-color: $accent-red;
  color: white;

  &:hover {
    background: $accent-red;
    color: white;
  }
}

.ellipsis {
  padding: 8px 4px;
  color: $text-muted;
  font-size: $font-size-sm;
}
</style>
