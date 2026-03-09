import axios from 'axios'

const axiosInstance = axios.create({
  baseURL: 'https://api.themoviedb.org/3',
  timeout: 15000,
})

// Request interceptor: attach API key and language
axiosInstance.interceptors.request.use((config) => {
  config.params = {
    api_key: import.meta.env.VITE_TMDB_API_KEY,
    language: 'ru-RU',
    ...config.params,
  }
  return config
})

// Response interceptor: error handling
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error)
    }

    const status = error.response?.status
    if (status === 401) {
      console.error('[TMDB] Invalid API key')
    } else if (status === 404) {
      console.error('[TMDB] Resource not found')
    } else if (status === 429) {
      console.error('[TMDB] Rate limit exceeded')
    } else {
      console.error('[TMDB] Request failed:', error.message)
    }

    return Promise.reject(error)
  },
)

export default axiosInstance
