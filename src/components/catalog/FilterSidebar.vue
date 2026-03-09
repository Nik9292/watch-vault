<script setup lang="ts">
import { computed } from 'vue'
import { useGenresStore } from '@/stores/useGenresStore'
import GenreChips from './GenreChips.vue'
import type { FilterState } from '@/types'

const props = defineProps<{ filters: FilterState; catalogType: string; visible?: boolean }>()

const emit = defineEmits<{
  toggleGenre: [id: number]; 'update:yearFrom': [value: number]; 'update:yearTo': [value: number]
  'update:ratingFrom': [value: number]; 'update:ratingTo': [value: number]
  'update:sortBy': [value: string]; 'update:country': [value: string]; reset: []; close: []
}>()

const genresStore = useGenresStore()
const genres = computed(() => props.catalogType === 'tv' ? genresStore.tvGenres : genresStore.movieGenres)

const sortOptions = [
  { value: 'popularity.desc', label: 'По популярности' },
  { value: 'vote_average.desc', label: 'По рейтингу' },
  { value: 'primary_release_date.desc', label: 'По дате (новые)' },
  { value: 'primary_release_date.asc', label: 'По дате (старые)' },
]

const countries = [
  { code: '', label: 'Все страны' }, { code: 'US', label: 'США' }, { code: 'GB', label: 'Великобритания' },
  { code: 'FR', label: 'Франция' }, { code: 'DE', label: 'Германия' }, { code: 'JP', label: 'Япония' },
  { code: 'KR', label: 'Южная Корея' }, { code: 'RU', label: 'Россия' }, { code: 'IN', label: 'Индия' },
]

const currentYear = new Date().getFullYear()
</script>

<template>
  <aside :class="[$style.sidebar, { [$style.visible]: visible }]">
    <div :class="$style.header">
      <h3 :class="$style.title">Фильтры</h3>
      <button :class="$style.closeBtn" @click="emit('close')">✕</button>
    </div>

    <div :class="$style.section">
      <h4 :class="$style.label">Сортировка</h4>
      <select
        :class="$style.select"
        :value="filters.sortBy"
        @change="emit('update:sortBy', ($event.target as HTMLSelectElement).value)"
      >
        <option
          v-for="opt in sortOptions"
          :key="opt.value"
          :value="opt.value"
        >
          {{ opt.label }}
        </option>
      </select>
    </div>

    <div :class="$style.section">
      <h4 :class="$style.label">Жанры</h4>
      <GenreChips
        :genres="genres"
        :selected="filters.genres"
        @toggle="emit('toggleGenre', $event)"
      />
    </div>

    <div :class="$style.section">
      <h4 :class="$style.label">Год выпуска</h4>
      <div :class="$style.rangeGroup">
        <div :class="$style.rangeField">
          <span>От</span>
          <input
            type="range"
            :min="1950"
            :max="currentYear"
            :value="filters.yearFrom"
            @input="emit('update:yearFrom', Number(($event.target as HTMLInputElement).value))"
          />
          <span :class="$style.rangeValue">{{ filters.yearFrom }}</span>
        </div>
        <div :class="$style.rangeField">
          <span>До</span>
          <input
            type="range"
            :min="1950"
            :max="currentYear"
            :value="filters.yearTo"
            @input="emit('update:yearTo', Number(($event.target as HTMLInputElement).value))"
          />
          <span :class="$style.rangeValue">{{ filters.yearTo }}</span>
        </div>
      </div>
    </div>

    <div :class="$style.section">
      <h4 :class="$style.label">Рейтинг</h4>
      <div :class="$style.rangeGroup">
        <div :class="$style.rangeField">
          <span>От</span>
          <input
            type="range"
            min="0"
            max="10"
            step="0.5"
            :value="filters.ratingFrom"
            @input="emit('update:ratingFrom', Number(($event.target as HTMLInputElement).value))"
          />
          <span :class="$style.rangeValue">{{ filters.ratingFrom }}</span>
        </div>
        <div :class="$style.rangeField">
          <span>До</span>
          <input
            type="range"
            min="0"
            max="10"
            step="0.5"
            :value="filters.ratingTo"
            @input="emit('update:ratingTo', Number(($event.target as HTMLInputElement).value))"
          />
          <span :class="$style.rangeValue">{{ filters.ratingTo }}</span>
        </div>
      </div>
    </div>

    <div :class="$style.section">
      <h4 :class="$style.label">Страна</h4>
      <select
        :class="$style.select"
        :value="filters.country"
        @change="emit('update:country', ($event.target as HTMLSelectElement).value)"
      >
        <option
          v-for="c in countries"
          :key="c.code"
          :value="c.code"
        >
          {{ c.label }}
        </option>
      </select>
    </div>

    <button :class="$style.resetBtn" @click="emit('reset')">Сбросить фильтры</button>
  </aside>
</template>

<style module lang="scss">
@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.sidebar {
  width: $sidebar-width;
  flex-shrink: 0;
  padding: 24px;
  background: $bg-card;
  border-radius: $card-radius;
  height: fit-content;
  position: sticky;
  top: calc($header-height + 24px);

  @include respond-to('tablet-down') {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    z-index: $z-sidebar;
    border-radius: 0;
    overflow-y: auto;
    transform: translateX(-100%);
    transition: transform $transition-base;
    width: $sidebar-width;
  }
}

.visible {
  @include respond-to('tablet-down') {
    transform: translateX(0);
  }
}

.header {
  @include flex-between;
  margin-bottom: 24px;
}

.title {
  font-size: $font-size-lg;
  color: $text-primary;
  margin: 0;
}

.closeBtn {
  @include btn-reset;
  color: $text-muted;
  font-size: 18px;
  display: none;

  @include respond-to('tablet-down') {
    display: block;
  }
}

.section {
  margin-bottom: 24px;
}

.label {
  font-size: $font-size-sm;
  color: $text-secondary;
  margin: 0 0 10px;
  font-weight: 600;
}

.select {
  width: 100%;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid $border-color;
  border-radius: $radius-md;
  color: $text-primary;
  font-size: $font-size-sm;
  font-family: $font-family;
  outline: none;

  option {
    background: $bg-card;
    color: $text-primary;
  }

  &:focus {
    border-color: $accent-blue;
  }
}

.rangeGroup {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rangeField {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: $font-size-xs;
  color: $text-muted;

  input[type='range'] {
    flex: 1;
    accent-color: $accent-red;
  }
}

.rangeValue {
  min-width: 32px;
  text-align: right;
  font-weight: 600;
  color: $text-primary;
}

.resetBtn {
  @include btn-reset;
  width: 100%;
  padding: 10px;
  border: 1px solid $border-color;
  border-radius: $radius-md;
  color: $text-secondary;
  font-size: $font-size-sm;
  transition: all $transition-fast;

  &:hover {
    border-color: $accent-red;
    color: $accent-red;
  }
}
</style>
