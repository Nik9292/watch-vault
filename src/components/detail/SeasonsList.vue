<script setup lang="ts">
import { posterUrl } from '@/types'
import type { Season } from '@/types'

defineProps<{ seasons: Season[]; status: string }>()

function getStatusLabel(status: string): string {
  const map: Record<string, string> = { 'Returning Series': 'Выходит', 'Ended': 'Завершён', 'Canceled': 'Отменён', 'In Production': 'В производстве' }
  return map[status] || status
}
function getStatusColor(status: string): string {
  if (status === 'Returning Series') return '#4CAF50'
  if (status === 'Ended') return '#9CA3AF'
  if (status === 'Canceled') return '#E94560'
  return '#FFC107'
}
</script>

<template>
  <div>
    <div
      :class="$style.statusBadge"
      :style="{ background: getStatusColor(status) }"
    >
      {{ getStatusLabel(status) }}
    </div>
    <div :class="$style.list">
      <div
        v-for="season in seasons"
        :key="season.id"
        :class="$style.season"
      >
        <img
          :src="posterUrl(season.poster_path)"
          :alt="season.name"
          :class="$style.poster"
        />
        <div :class="$style.info">
          <h4 :class="$style.name">{{ season.name }}</h4>
          <div :class="$style.meta">
            <span v-if="season.air_date">{{ season.air_date.substring(0, 4) }}</span>
            <span>{{ season.episode_count }} эпиз.</span>
          </div>
          <p v-if="season.overview" :class="$style.overview">{{ season.overview }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style module lang="scss">
@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.statusBadge {
  display: inline-block;
  padding: 4px 14px;
  border-radius: 20px;
  font-size: $font-size-xs;
  font-weight: 700;
  color: white;
  margin-bottom: 20px;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.season {
  display: flex;
  gap: 16px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: $radius-md;

  &:hover {
    background: rgba(255, 255, 255, 0.06);
  }
}

.poster {
  width: 80px;
  border-radius: $radius-sm;
  object-fit: cover;
  flex-shrink: 0;
}

.info {
  flex: 1;
  min-width: 0;
}

.name {
  font-size: $font-size-base;
  font-weight: 600;
  color: $text-primary;
  margin: 0 0 4px;
}

.meta {
  display: flex;
  gap: 8px;
  font-size: $font-size-xs;
  color: $text-muted;
  margin-bottom: 8px;
}

.overview {
  font-size: $font-size-xs;
  color: $text-secondary;
  line-height: 1.5;
  margin: 0;
  @include text-truncate(3);
}
</style>
