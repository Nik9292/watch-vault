// Media type enum
export enum MediaType {
  Movie = 'movie',
  Tv = 'tv',
  Person = 'person',
}

// Genre
export interface Genre {
  id: number
  name: string
}

// Base media interface
export interface MediaBase {
  id: number
  overview: string
  poster_path: string | null
  backdrop_path: string | null
  vote_average: number
  vote_count: number
  popularity: number
  genre_ids: number[]
  original_language: string
}

// Movie
export interface Movie extends MediaBase {
  media_type?: MediaType.Movie
  title: string
  original_title: string
  release_date: string
  adult: boolean
  video: boolean
}

// Movie detail (from /movie/:id)
export interface MovieDetail extends Omit<Movie, 'genre_ids'> {
  genres: Genre[]
  runtime: number
  budget: number
  revenue: number
  status: string
  tagline: string
  production_countries: { iso_3166_1: string; name: string }[]
  videos?: { results: Video[] }
  credits?: Credits
  similar?: ApiResponse<Movie>
}

// TV Show
export interface TvShow extends MediaBase {
  media_type?: MediaType.Tv
  name: string
  original_name: string
  first_air_date: string
  origin_country: string[]
}

// TV Show detail
export interface TvShowDetail extends Omit<TvShow, 'genre_ids'> {
  genres: Genre[]
  episode_run_time: number[]
  number_of_seasons: number
  number_of_episodes: number
  status: string
  tagline: string
  seasons: Season[]
  production_countries: { iso_3166_1: string; name: string }[]
  videos?: { results: Video[] }
  credits?: Credits
  similar?: ApiResponse<TvShow>
}

// Season
export interface Season {
  id: number
  air_date: string
  episode_count: number
  name: string
  overview: string
  poster_path: string | null
  season_number: number
  vote_average: number
}

// Person
export interface Person {
  id: number
  name: string
  profile_path: string | null
  known_for_department: string
  popularity: number
  media_type?: MediaType.Person
  known_for?: (Movie | TvShow)[]
}

// Person detail
export interface PersonDetail extends Person {
  biography: string
  birthday: string | null
  deathday: string | null
  place_of_birth: string | null
  also_known_as: string[]
  homepage: string | null
  imdb_id: string | null
  gender: number
}

// Cast & Crew
export interface CastMember {
  id: number
  name: string
  character: string
  profile_path: string | null
  order: number
  known_for_department: string
}

export interface CrewMember {
  id: number
  name: string
  job: string
  department: string
  profile_path: string | null
}

export interface Credits {
  cast: CastMember[]
  crew: CrewMember[]
}

// Combined credits for person
export interface PersonCreditCast {
  id: number
  title?: string
  name?: string
  character: string
  poster_path: string | null
  vote_average: number
  release_date?: string
  first_air_date?: string
  media_type: MediaType.Movie | MediaType.Tv
  genre_ids: number[]
}

export interface PersonCredits {
  cast: PersonCreditCast[]
}

// Video (trailer)
export interface Video {
  id: string
  key: string
  name: string
  site: string
  type: string
  official: boolean
  iso_639_1: string
}

// API response wrapper
export interface ApiResponse<T> {
  page: number
  results: T[]
  total_pages: number
  total_results: number
}

// Multi search result
export type MultiSearchResult = (Movie & { media_type: MediaType.Movie }) |
  (TvShow & { media_type: MediaType.Tv }) |
  (Person & { media_type: MediaType.Person })

// User actions stored in favorites store
export interface UserMediaAction {
  id: number
  mediaType: MediaType.Movie | MediaType.Tv
  title: string
  posterPath: string | null
  addedAt: number
}

export interface UserRating extends UserMediaAction {
  rating: number
}

// Filter state
export interface FilterState {
  genres: number[]
  yearFrom: number
  yearTo: number
  ratingFrom: number
  ratingTo: number
  sortBy: string
  country: string
}

// Country
export interface Country {
  iso_3166_1: string
  english_name: string
  native_name: string
}

// Type guards
export function isMovie(item: Movie | TvShow | Person): item is Movie {
  return 'title' in item
}

export function isTvShow(item: Movie | TvShow | Person): item is TvShow {
  return 'name' in item && !('known_for_department' in item)
}

export function isPerson(item: Movie | TvShow | Person): item is Person {
  return 'known_for_department' in item
}

// Image URL helpers
export const IMG_BASE = 'https://image.tmdb.org/t/p'

export function posterUrl(path: string | null, size: 'w342' | 'w500' = 'w342'): string {
  return path ? `${IMG_BASE}/${size}${path}` : '/no-poster.svg'
}

export function backdropUrl(path: string | null, size: 'w1280' | 'original' = 'w1280'): string {
  return path ? `${IMG_BASE}/${size}${path}` : ''
}

export function profileUrl(path: string | null, size: 'w185' = 'w185'): string {
  return path ? `${IMG_BASE}/${size}${path}` : '/no-avatar.svg'
}
