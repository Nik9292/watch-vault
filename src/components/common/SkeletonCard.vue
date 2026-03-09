<template>
  <div :class="$style.skeleton">
    <div :class="$style.poster" />
    <div :class="$style.content">
      <div :class="$style.title" />
      <div :class="$style.meta" />
    </div>
  </div>
</template>

<style module lang="scss">
@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.skeleton {
  border-radius: $card-radius;
  overflow: hidden;
  background: $bg-card;
}

.poster {
  aspect-ratio: 2 / 3;
  @include skeleton-pulse;
}

.content {
  padding: 12px;
}

.title {
  height: 16px;
  width: 80%;
  border-radius: 4px;
  margin-bottom: 8px;
  @include skeleton-pulse;
}

.meta {
  height: 12px;
  width: 50%;
  border-radius: 4px;
  @include skeleton-pulse;
}
</style>
