<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { movieApi } from '@/api/movieApi'
import { tvApi } from '@/api/tvApi'
import type { Movie, TvShow } from '@/types'
import HeroSlider from '@/components/home/HeroSlider.vue'
import SectionScroller from '@/components/home/SectionScroller.vue'

const heroItems = ref<(Movie | TvShow)[]>([])
const trending = ref<(Movie | TvShow)[]>([])
const popularMovies = ref<Movie[]>([])
const popularTv = ref<TvShow[]>([])
const animations = ref<Movie[]>([])
const documentaries = ref<Movie[]>([])
const loading = ref(true)

onMounted(async () => {
  try {
    const [trendRes, moviesRes, tvRes, animRes, docRes] = await Promise.all([
      movieApi.getTrendingAll('week'),
      movieApi.getPopular(),
      tvApi.getPopular(),
      movieApi.discover({ with_genres: 16, sort_by: 'popularity.desc' }),
      movieApi.discover({ with_genres: 99, sort_by: 'popularity.desc' }),
    ])

    heroItems.value = trendRes.data.results.slice(0, 5)
    trending.value = trendRes.data.results.slice(0, 20)
    popularMovies.value = moviesRes.data.results
    popularTv.value = tvRes.data.results
    animations.value = animRes.data.results
    documentaries.value = docRes.data.results
  } catch (error) {
    console.error('Failed to load home data:', error)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <HeroSlider :items="heroItems" />

    <SectionScroller
      title="Сейчас в тренде"
      :items="trending"
      :loading="loading"
    />
    <SectionScroller
      title="Популярные фильмы"
      :items="popularMovies"
      :loading="loading"
    />
    <SectionScroller
      title="Популярные сериалы"
      :items="popularTv"
      :loading="loading"
    />
    <SectionScroller
      title="Мультфильмы"
      :items="animations"
      :loading="loading"
    />
    <SectionScroller
      title="Документалки"
      :items="documentaries"
      :loading="loading"
    />
  </div>
</template>
