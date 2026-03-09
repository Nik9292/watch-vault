# WatchVault

Персональный каталог фильмов и сериалов на базе TMDB API.

## Стек технологий

- **Vue 3** — Composition API + `<script setup>`
- **TypeScript** — строгая типизация
- **Vite** — сборщик
- **Vue Router 4** — маршрутизация с lazy loading
- **Pinia** — стейт-менеджмент (setup stores)
- **Axios** — HTTP-клиент с интерцепторами
- **SCSS Modules** — стилизация
- **Vitest + Vue Test Utils** — тесты
- **TMDB API v3** — источник данных

## Возможности

- Просмотр трендов, популярных фильмов и сериалов
- Каталог с фильтрами: жанры, год, рейтинг, страна, сортировка
- Бесконечный скролл с Intersection Observer
- Поиск с debounce и автокомплитом
- Детальные карточки с трейлерами, актёрами, похожими
- Персональная коллекция: лайки, избранное, просмотренное
- Система оценок (1-10)
- Рекомендации на основе лайков
- Адаптивный дизайн (мобильные, планшеты, десктоп)
- Тёмная тема

## Быстрый старт

```bash
# Клонировать репозиторий
git clone <url>
cd watch-vault

# Установить зависимости
npm install

# Создать .env файл с TMDB API ключом
cp .env.example .env
# Заполнить VITE_TMDB_API_KEY в .env

# Запустить dev сервер
npm run dev

# Запустить тесты
npm run test
```

## Структура проекта

```
src/
├── api/            # Axios instance и API эндпоинты
├── components/     # Vue компоненты (common, catalog, detail, home)
├── composables/    # Composition API хуки
├── directives/     # Custom directives (v-lazy-img)
├── stores/         # Pinia stores
├── views/          # Страницы приложения
├── router/         # Vue Router конфигурация
├── types/          # TypeScript интерфейсы и типы
└── assets/styles/  # SCSS переменные и миксины
```

## Страницы

| Маршрут | Описание |
|---------|----------|
| `/` | Главная — hero-слайдер, секции с трендами |
| `/movies` | Каталог фильмов с фильтрами |
| `/tv` | Каталог сериалов |
| `/animation` | Мультфильмы |
| `/documentary` | Документалки |
| `/movie/:id` | Карточка фильма |
| `/tv/:id` | Карточка сериала |
| `/person/:id` | Страница актёра |
| `/search?q=` | Результаты поиска |
| `/collection` | Моя коллекция |
| `/recommendations` | Рекомендации |

## TMDB API

Для работы необходим API ключ TMDB. Получить бесплатно: [themoviedb.org](https://www.themoviedb.org/settings/api)

## Лицензия

MIT
