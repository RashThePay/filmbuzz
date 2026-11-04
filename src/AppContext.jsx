import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { fetchMeta, hasCredentials } from './lib/api';

const AppContext = createContext(null);
export function AppProvider({ children }) {
  const [meta, setMeta] = useState({ movieGenres: [], tvGenres: [], countries: [], languages: [], movieProviders: [], tvProviders: [], movieCerts: {}, tvCerts: {} });
  const [metaLoading, setMetaLoading] = useState(true);
  const [connected, setConnected] = useState(hasCredentials());
  const [connectOpen, setConnectOpen] = useState(false);
  const [watchlist, setWatchlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('filmbuzz_watchlist') || '[]'); } catch { return []; }
  });
  useEffect(() => {
    if (!connected) { setMetaLoading(false); return; }
    setMetaLoading(true);
    fetchMeta().then(setMeta).catch(() => {}).finally(() => setMetaLoading(false));
  }, [connected]);
  useEffect(() => localStorage.setItem('filmbuzz_watchlist', JSON.stringify(watchlist)), [watchlist]);
  const toggleWatchlist = (item, type) => setWatchlist((current) => {
    const id = `${type}-${item.id}`;
    return current.some((x) => x.key === id)
      ? current.filter((x) => x.key !== id)
      : [{ key: id, id: item.id, type, title: item.title || item.name, poster_path: item.poster_path, backdrop_path: item.backdrop_path, vote_average: item.vote_average, release_date: item.release_date || item.first_air_date, overview: item.overview, media_type: type }, ...current];
  });
  const value = useMemo(() => ({
    meta, metaLoading, connected, setConnected, connectOpen, setConnectOpen,
    watchlist, toggleWatchlist,
  }), [meta, metaLoading, connected, connectOpen, watchlist]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp() { return useContext(AppContext); }
