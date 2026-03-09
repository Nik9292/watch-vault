<script setup lang="ts">
import { onMounted } from 'vue'
import { useGenresStore } from './stores/useGenresStore'
import AppHeader from './components/common/AppHeader.vue'

const genresStore = useGenresStore()

onMounted(() => {
  genresStore.fetchGenres()
})
</script>

<template>
  <div :class="$style.app">
    <AppHeader />
    <main :class="$style.main">
      <router-view v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </router-view>
    </main>
  </div>
</template>

<style module lang="scss">
@use '@/assets/styles/variables' as *;

.app {
  min-height: 100vh;
  background: $bg-primary;
  color: $text-primary;
  font-family: $font-family;
}

.main {
  min-height: calc(100vh - $header-height);
}
</style>

<style lang="scss">
@use '@/assets/styles/variables' as *;

*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  scroll-behavior: smooth;
}

body {
  background: $bg-primary;
  color: $text-primary;
  font-family: $font-family;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

a {
  color: inherit;
}

img {
  max-width: 100%;
  display: block;
}

button {
  font-family: inherit;
}

// Page transitions
.page-enter-active {
  transition: opacity 0.25s ease;
}

.page-leave-active {
  transition: opacity 0.15s ease;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
}

// Fade transition
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
