# Filmbuzz

A dark, cinematic movie and TV discovery website powered by [The Movie Database (TMDB)](https://www.themoviedb.org/).

## What’s included

- Discovery homepage with weekly trending titles, popular movies and series, top-rated picks, and movies currently in theaters.
- Global multi-search across movies, TV shows, and people.
- Dedicated movie and TV detail pages with artwork, ratings, synopsis, genres, trailers, cast, crew, recommendations, seasons, production information, and streaming availability where supplied by TMDB.
- Separate movie and TV discovery pages with server-side filtering and pagination.
- Advanced TMDB filters, including sorting, include/exclude genres, release and air dates, year, ratings, vote count, runtime, original language, origin country, certification, streaming country, provider and monetization type, keywords, people, cast, crew, companies, networks, TV status/type, release type, timezone, and content flags.
- Personal watchlist saved in the current browser.
- Responsive desktop and mobile layouts.

## Run locally

Requirements: Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Vite will print the local URL (normally `http://localhost:5173`).

## Connect TMDB

Filmbuzz needs your own TMDB API credential. There are two ways to provide it:

1. Start the site and click the settings icon in the top-right corner. Paste your **API Read Access Token** (recommended) or your **v3 API Key**. It is stored in this browser's local storage.
2. Or copy `.env.example` to `.env` and set `VITE_TMDB_ACCESS_TOKEN` or `VITE_TMDB_API_KEY`, then restart the dev server.

Get credentials from [TMDB API settings](https://www.themoviedb.org/settings/api). You need an approved TMDB account/API application.

**Security note:** this is a client-side app. Credentials entered in the browser or exposed through `VITE_` build variables can be inspected by visitors. That is acceptable for a private/personal deployment, but for a public production site you should add a small server-side API proxy and keep credentials on the server.

## Production build

```bash
npm run build
npm run preview
```

The deployable static site is generated in `dist/`. When deploying to a static host, configure an SPA fallback so unknown paths (such as `/title/movie/550`) are served from `/index.html`.

## Attribution

This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming availability data is powered by JustWatch. The required JustWatch attribution is shown alongside streaming availability and provider filters.

## Tech stack

- React 18
- Vite 6
- React Router
- Lucide icons
- TMDB API v3
