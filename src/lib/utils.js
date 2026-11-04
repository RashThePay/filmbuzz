export const titleOf = (item) => item?.title || item?.name || item?.original_title || item?.original_name || 'Untitled';
export const dateOf = (item) => item?.release_date || item?.first_air_date || '';
export const yearOf = (item) => dateOf(item)?.slice(0, 4) || '—';
export const mediaTypeOf = (item, fallback = 'movie') => item?.media_type === 'tv' || item?.first_air_date || fallback === 'tv' ? 'tv' : 'movie';
export const formatRuntime = (minutes) => minutes ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : '—';
export const formatNumber = (n) => new Intl.NumberFormat('en', { notation: n > 9999 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(n || 0);
export const genreNames = (ids = [], all = []) => ids.map((id) => all.find((g) => g.id === id)?.name).filter(Boolean);
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const cleanObject = (obj) => Object.fromEntries(Object.entries(obj).filter(([, value]) => value !== '' && value !== null && value !== undefined && value !== false));
