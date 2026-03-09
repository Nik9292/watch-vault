import { describe, it, expect, beforeEach, vi } from 'vitest'

// Mock IntersectionObserver for jsdom
class MockIntersectionObserver {
  callback: IntersectionObserverCallback
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback
  }
  observe() { /* noop */ }
  unobserve() { /* noop */ }
  disconnect() { /* noop */ }
}

vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import MovieCard from '@/components/catalog/MovieCard.vue'
import { MediaType } from '@/types'
import type { Movie } from '@/types'
import vLazyImg from '@/directives/vLazyImg'

const mockMovie: Movie = {
  id: 550,
  title: 'Fight Club',
  original_title: 'Fight Club',
  overview: 'A ticking-Loss test',
  poster_path: '/pB8BM7pdSp6B6Ih7QI4S2t0PIl.jpg',
  backdrop_path: '/hZkgoQYus5dXo3H8T7Uef6DNknx.jpg',
  vote_average: 8.4,
  vote_count: 25000,
  popularity: 50,
  genre_ids: [18, 53],
  original_language: 'en',
  release_date: '1999-10-15',
  adult: false,
  video: false,
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: { template: '<div />' } },
    { path: '/movie/:id', component: { template: '<div />' } },
  ],
})

describe('MovieCard', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  function mountCard(props = {}) {
    return mount(MovieCard, {
      props: { item: mockMovie, ...props },
      global: {
        plugins: [router, createPinia()],
        directives: { 'lazy-img': vLazyImg },
      },
    })
  }

  it('should render movie title', () => {
    const wrapper = mountCard()
    expect(wrapper.text()).toContain('Fight Club')
  })

  it('should render year', () => {
    const wrapper = mountCard()
    expect(wrapper.text()).toContain('1999')
  })

  it('should render rating', () => {
    const wrapper = mountCard()
    expect(wrapper.text()).toContain('8.4')
  })

  it('should navigate to detail page on click', async () => {
    await router.isReady()
    const wrapper = mountCard()
    await wrapper.trigger('click')
    // Wait for navigation to complete
    await new Promise(resolve => setTimeout(resolve, 50))
    await router.isReady()
    expect(router.currentRoute.value.path).toBe('/movie/550')
  })
})
