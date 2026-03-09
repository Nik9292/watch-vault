import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
  },
  {
    path: '/movies',
    name: 'movies',
    component: () => import('@/views/CatalogView.vue'),
    meta: { catalogType: 'movie' },
  },
  {
    path: '/tv',
    name: 'tv',
    component: () => import('@/views/CatalogView.vue'),
    meta: { catalogType: 'tv' },
  },
  {
    path: '/animation',
    name: 'animation',
    component: () => import('@/views/CatalogView.vue'),
    meta: { catalogType: 'animation' },
  },
  {
    path: '/documentary',
    name: 'documentary',
    component: () => import('@/views/CatalogView.vue'),
    meta: { catalogType: 'documentary' },
  },
  {
    path: '/movie/:id',
    name: 'movie-detail',
    component: () => import('@/views/DetailView.vue'),
    meta: { mediaType: 'movie' },
  },
  {
    path: '/tv/:id',
    name: 'tv-detail',
    component: () => import('@/views/DetailView.vue'),
    meta: { mediaType: 'tv' },
  },
  {
    path: '/person/:id',
    name: 'person',
    component: () => import('@/views/PersonView.vue'),
  },
  {
    path: '/search',
    name: 'search',
    component: () => import('@/views/SearchView.vue'),
  },
  {
    path: '/collection',
    name: 'collection',
    component: () => import('@/views/FavoritesView.vue'),
  },
  {
    path: '/recommendations',
    name: 'recommendations',
    component: () => import('@/views/RecommendationsView.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash }
    return { top: 0 }
  },
})

// Navigation guard
router.beforeEach((to, _from, next) => {
  // Could add analytics, auth checks here
  next()
})

export default router
