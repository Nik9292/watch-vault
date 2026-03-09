<script setup lang="ts">
defineProps<{
  title: string
  description?: string
  actionLabel?: string
  actionTo?: string
}>()
</script>

<template>
  <div :class="$style.empty">
    <div :class="$style.illustration">
      <svg viewBox="0 0 120 120" fill="none" :class="$style.svg">
        <circle cx="60" cy="60" r="50" stroke="currentColor" stroke-width="2" opacity="0.2" />
        <path d="M45 55 L55 65 L75 45" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.4" />
        <circle cx="60" cy="60" r="30" stroke="currentColor" stroke-width="1.5" opacity="0.15" />
      </svg>
    </div>
    <h3 :class="$style.title">{{ title }}</h3>
    <p v-if="description" :class="$style.description">{{ description }}</p>
    <router-link v-if="actionLabel && actionTo" :to="actionTo" :class="$style.action">
      {{ actionLabel }}
    </router-link>
  </div>
</template>

<style module lang="scss">
@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.empty {
  @include flex-center;
  flex-direction: column;
  padding: 64px 24px;
  text-align: center;
}

.illustration { margin-bottom: 24px; }

.svg {
  width: 120px;
  height: 120px;
  color: $text-muted;
}

.title {
  font-size: $font-size-xl;
  color: $text-primary;
  margin: 0 0 8px;
}

.description {
  font-size: $font-size-sm;
  color: $text-secondary;
  max-width: 360px;
  margin: 0 0 24px;
  line-height: 1.5;
}

.action {
  display: inline-block;
  padding: 10px 24px;
  background: $accent-red;
  color: white;
  text-decoration: none;
  border-radius: 24px;
  font-size: $font-size-sm;
  font-weight: 600;
  transition: background $transition-fast, transform $transition-fast;

  &:hover {
    background: #d13050;
    transform: translateY(-1px);
  }
}
</style>
