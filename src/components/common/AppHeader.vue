<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import SearchBar from './SearchBar.vue'

const router = useRouter()
const route = useRoute()
const mobileMenuOpen = ref(false)

const navLinks = [
  { path: '/', label: 'Главная' },
  { path: '/movies', label: 'Фильмы' },
  { path: '/tv', label: 'Сериалы' },
  { path: '/animation', label: 'Мультфильмы' },
  { path: '/documentary', label: 'Документалки' },
  { path: '/collection', label: 'Коллекция' },
  { path: '/recommendations', label: 'Рекомендации' },
]

function isActive(path: string): boolean {
  return route.path === path
}

function navigate(path: string) {
  router.push(path)
  mobileMenuOpen.value = false
}
</script>

<template>
  <header :class="$style.header">
    <div :class="$style.container">
      <router-link to="/" :class="$style.logo">
        <span :class="$style.logoIcon">🎬</span>
        <span :class="$style.logoText">WatchVault</span>
      </router-link>

      <nav :class="[$style.nav, { [$style.navOpen]: mobileMenuOpen }]">
        <button
          v-for="link in navLinks"
          :key="link.path"
          :class="[$style.navLink, { [$style.active]: isActive(link.path) }]"
          @click="navigate(link.path)"
        >{{ link.label }}</button>
      </nav>

      <SearchBar :class="$style.search" />

      <button :class="$style.burger" @click="mobileMenuOpen = !mobileMenuOpen">
        <span />
        <span />
        <span />
      </button>
    </div>

    <Transition name="fade">
      <div v-if="mobileMenuOpen" :class="$style.overlay" @click="mobileMenuOpen = false" />
    </Transition>
  </header>
</template>

<style module lang="scss">
@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.header {
  position: sticky;
  top: 0;
  z-index: $z-header;
  background: $bg-card;
  border-bottom: 1px solid $border-color;
}

.container {
  @include container;
  @include flex-between;
  height: $header-height;
  gap: 16px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: $text-primary;
  flex-shrink: 0;
}

.logoIcon {
  font-size: 24px;
}

.logoText {
  font-size: $font-size-xl;
  font-weight: 700;
  letter-spacing: -0.5px;
  background: linear-gradient(135deg, $accent-red, #f06a80);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.nav {
  display: flex;
  align-items: center;
  gap: 4px;

  @include respond-to('tablet-down') {
    position: fixed;
    top: $header-height;
    left: 0;
    right: 0;
    bottom: 0;
    flex-direction: column;
    background: $bg-card;
    padding: 24px;
    gap: 8px;
    z-index: $z-sidebar;
    transform: translateX(-100%);
    transition: transform $transition-base;
  }
}

.navOpen {
  @include respond-to('tablet-down') {
    transform: translateX(0);
  }
}

.navLink {
  @include btn-reset;
  padding: 8px 12px;
  font-size: $font-size-sm;
  color: $text-secondary;
  border-radius: $radius-sm;
  transition: color $transition-fast, background $transition-fast;
  white-space: nowrap;

  &:hover {
    color: $text-primary;
    background: rgba(255, 255, 255, 0.05);
  }

  @include respond-to('tablet-down') {
    width: 100%;
    text-align: left;
    padding: 12px 16px;
    font-size: $font-size-base;
  }
}

.active {
  color: $accent-red !important;
  background: rgba($accent-red, 0.1);
}

.search {
  @include respond-to('mobile') {
    display: none;
  }
}

.burger {
  @include btn-reset;
  display: none;
  flex-direction: column;
  gap: 5px;
  padding: 4px;

  span {
    display: block;
    width: 22px;
    height: 2px;
    background: $text-primary;
    border-radius: 1px;
  }

  @include respond-to('tablet-down') {
    display: flex;
  }
}

.overlay {
  position: fixed;
  inset: 0;
  top: $header-height;
  background: rgba(0, 0, 0, 0.5);
  z-index: $z-overlay;
}
</style>
