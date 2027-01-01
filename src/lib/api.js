const BASE = '/api/tmdb';
const IMAGE_BASE = '/api/tmdb-image';

function credentials() {
  const storedToken = localStorage.getItem('filmbuzz_tmdb_token') || '';
  const storedKey = localStorage.getItem('filmbuzz_tmdb_key') || '';
  return {
    token: storedToken || import.meta.env.VITE_TMDB_ACCESS_TOKEN || '',
    key: storedKey || import.meta.env.VITE_TMDB_API_KEY || '',
  };
}

export function hasCredentials() {
  return true;
}

export function saveCredentials({ token, key }) {
  if (token?.trim()) localStorage.setItem('filmbuzz_tmdb_token', token.trim());
  else localStorage.removeItem('filmbuzz_tmdb_token');
  if (key?.trim()) localStorage.setItem('filmbuzz_tmdb_key', key.trim());
  else localStorage.removeItem('filmbuzz_tmdb_key');
}

export function clearCredentials() {
  localStorage.removeItem('filmbuzz_tmdb_token');
  localStorage.removeItem('filmbuzz_tmdb_key');
}

export async function tmdb(path, params = {}, signal) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') query.set(k, String(v));
  });
  if (!query.has('language')) query.set('language', 'en-US');
  const queryString = query.toString();
  const url = `${BASE}${path}${queryString ? `?${queryString}` : ''}`;
  const response = await fetch(url, { headers: { accept: 'application/json' }, signal });
  if (!response.ok) {
    let detail = '';
    try { const payload = await response.json(); detail = payload.status_message || payload.message || ''; } catch { /* noop */ }
    if (response.status === 401) throw new Error('TMDB rejected the credentials. Check your API key or Read Access Token.');
    if (response.status === 429) throw new Error('TMDB is receiving too many requests. Please try again in a moment.');
    throw new Error(detail || `TMDB request failed (${response.status}).`);
  }
  return response.json();
}

export function image(path, size = 'w500') {
  return path ? `${IMAGE_BASE}?size=${encodeURIComponent(size)}&path=${encodeURIComponent(path)}` : '';
}

export const backdrop = (path, size = 'w1280') => image(path, size);

export async function discover(type, filters = {}, page = 1, signal) {
  const params = { page, ...filters };
  return tmdb(`/discover/${type}`, params, signal);
}

export async function searchAll(query, page = 1, signal) {
  return tmdb('/search/multi', { query, page, include_adult: false }, signal);
}

export async function titleDetails(type, id, signal) {
  const [details, providers] = await Promise.all([
    tmdb(`/${type}/${id}`, { append_to_response: 'credits,videos,recommendations,similar,external_ids', include_image_language: 'en,null' }, signal),
    tmdb(`/${type}/${id}/watch/providers`, {}, signal).catch(() => null),
  ]);
  return { ...details, 'watch/providers': providers };
}

export async function seasonDetails(type, id, seasonNumber, signal) {
  return tmdb(`/${type}/${id}/season/${seasonNumber}`, {}, signal);
}

export async function fetchMeta() {
  const [movieGenres, tvGenres, countries, languages, movieProviders, tvProviders, movieCerts, tvCerts] = await Promise.allSettled([
    tmdb('/genre/movie/list'), tmdb('/genre/tv/list'), tmdb('/configuration/countries'),
    tmdb('/configuration/languages'), tmdb('/watch/providers/movie', { watch_region: 'US' }),
    tmdb('/watch/providers/tv', { watch_region: 'US' }), tmdb('/certification/movie/list'), tmdb('/certification/tv/list'),
  ]);
  const get = (result, fallback) => result.status === 'fulfilled' ? result.value : fallback;
  return {
    movieGenres: get(movieGenres, { genres: [] }).genres || [],
    tvGenres: get(tvGenres, { genres: [] }).genres || [],
    countries: get(countries, []),
    languages: get(languages, []),
    movieProviders: get(movieProviders, { results: [] }).results || [],
    tvProviders: get(tvProviders, { results: [] }).results || [],
    movieCerts: get(movieCerts, { certifications: {} }).certifications || {},
    tvCerts: get(tvCerts, { certifications: {} }).certifications || {},
  };
}
