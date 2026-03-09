<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { personApi } from '@/api/personApi'
import { profileUrl, posterUrl, MediaType } from '@/types'
import type { PersonDetail, PersonCreditCast } from '@/types'

const route = useRoute()
const person = ref<PersonDetail | null>(null)
const credits = ref<PersonCreditCast[]>([])
const loading = ref(true)

async function fetchPerson() {
  const id = Number(route.params.id)
  if (!id) return

  loading.value = true
  try {
    const [detailRes, creditsRes] = await Promise.all([
      personApi.getDetails(id),
      personApi.getCombinedCredits(id),
    ])
    person.value = detailRes.data
    // Sort by date descending, filter out entries without poster
    credits.value = creditsRes.data.cast
      .filter((c) => c.poster_path)
      .sort((a, b) => {
        const dateA = a.release_date || a.first_air_date || ''
        const dateB = b.release_date || b.first_air_date || ''
        return dateB.localeCompare(dateA)
      })
  } catch (error) {
    console.error('Failed to load person:', error)
  } finally {
    loading.value = false
  }
}

watch(() => route.params.id, fetchPerson, { immediate: true })

function getTitle(c: PersonCreditCast): string {
  return c.title || c.name || ''
}

function getYear(c: PersonCreditCast): string {
  const date = c.release_date || c.first_air_date
  return date ? date.substring(0, 4) : ''
}

function getDetailPath(c: PersonCreditCast): string {
  return `/${c.media_type}/${c.id}`
}
</script>

<template>
  <div :class="$style.page">
    <div v-if="loading" :class="$style.loading">
      <div :class="$style.spinner" />
    </div>

    <template v-else-if="person">
      <div :class="$style.container">
        <div :class="$style.profile">
          <img
            :src="profileUrl(person.profile_path)"
            :alt="person.name"
            :class="$style.photo"
          />
          <div :class="$style.info">
            <h1 :class="$style.name">{{ person.name }}</h1>

            <div :class="$style.meta">
              <span v-if="person.birthday">
                Родился: {{ person.birthday }}
              </span>
              <span v-if="person.place_of_birth">
                {{ person.place_of_birth }}
              </span>
              <span v-if="person.deathday">
                Умер: {{ person.deathday }}
              </span>
            </div>

            <div v-if="person.biography" :class="$style.bio">
              <h3 :class="$style.bioTitle">Биография</h3>
              <p>{{ person.biography }}</p>
            </div>
          </div>
        </div>

        <div :class="$style.filmography">
          <h2 :class="$style.sectionTitle">
            Фильмография
            <span :class="$style.filmCount">{{ credits.length }}</span>
          </h2>

          <div :class="$style.grid">
            <router-link
              v-for="credit in credits"
              :key="`${credit.media_type}-${credit.id}-${credit.character}`"
              :to="getDetailPath(credit)"
              :class="$style.card"
            >
              <div :class="$style.posterWrap">
                <img
                  :src="posterUrl(credit.poster_path)"
                  :alt="getTitle(credit)"
                  :class="$style.poster"
                />
                <div :class="$style.ratingBadge">
                  {{ credit.vote_average.toFixed(1) }}
                </div>
              </div>
              <div :class="$style.cardContent">
                <div :class="$style.cardTitle">{{ getTitle(credit) }}</div>
                <div :class="$style.cardMeta">
                  <span v-if="getYear(credit)">{{ getYear(credit) }}</span>
                  <span :class="$style.cardType">
                    {{ credit.media_type === 'movie' ? 'Фильм' : 'Сериал' }}
                  </span>
                </div>
                <div v-if="credit.character" :class="$style.character">
                  {{ credit.character }}
                </div>
              </div>
            </router-link>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style module lang="scss">
@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.page {
  min-height: calc(100vh - $header-height);
}

.loading {
  @include flex-center;
  min-height: 400px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(255, 255, 255, 0.1);
  border-top-color: $accent-red;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.container {
  @include container;
  padding-top: 40px;
  padding-bottom: 48px;
}

.profile {
  display: flex;
  gap: 32px;
  margin-bottom: 48px;

  @include respond-to('mobile') {
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 24px;
  }
}

.photo {
  width: 250px;
  height: 375px;
  object-fit: cover;
  border-radius: $card-radius;
  flex-shrink: 0;
  box-shadow: $shadow-lg;

  @include respond-to('mobile') {
    width: 180px;
    height: 270px;
  }
}

.info {
  flex: 1;
  min-width: 0;
}

.name {
  font-size: $font-size-3xl;
  font-weight: 800;
  color: $text-primary;
  margin: 0 0 12px;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: $font-size-sm;
  color: $text-secondary;
  margin-bottom: 20px;

  span::after {
    content: '·';
    margin-left: 8px;
    color: $text-muted;
  }
  span:last-child::after { content: ''; }

  @include respond-to('mobile') {
    justify-content: center;
  }
}

.bio {
  line-height: 1.7;
  color: $text-secondary;
  font-size: $font-size-sm;

  p { margin: 0; }
}

.bioTitle {
  font-size: $font-size-base;
  color: $text-primary;
  margin: 0 0 8px;
}

.filmography {
  margin-top: 16px;
}

.sectionTitle {
  font-size: $font-size-xl;
  font-weight: 700;
  color: $text-primary;
  margin: 0 0 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.filmCount {
  padding: 2px 10px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  font-size: $font-size-sm;
  font-weight: 600;
  color: $text-muted;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 24px;

  @include respond-to('mobile') {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
}

.card {
  text-decoration: none;
  border-radius: $card-radius;
  overflow: hidden;
  background: $bg-card;
  @include card-hover;
}

.posterWrap {
  position: relative;
  aspect-ratio: 2 / 3;
}

.poster {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.ratingBadge {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 2px 8px;
  background: #4CAF50;
  border-radius: 6px;
  font-size: $font-size-xs;
  font-weight: 700;
  color: white;
}

.cardContent {
  padding: 10px 12px;
}

.cardTitle {
  font-size: $font-size-sm;
  font-weight: 600;
  color: $text-primary;
  @include text-truncate;
}

.cardMeta {
  display: flex;
  gap: 8px;
  font-size: $font-size-xs;
  color: $text-muted;
  margin: 2px 0;
}

.cardType {
  color: $accent-blue;
}

.character {
  font-size: $font-size-xs;
  color: $text-secondary;
  font-style: italic;
  @include text-truncate;
}
</style>
