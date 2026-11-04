import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { SlidersHorizontal, LayoutGrid, ChevronLeft, ChevronRight, Sparkles, X, Film, Tv } from 'lucide-react';
import { discover } from '../lib/api';
import { useApp } from '../AppContext';
import PosterCard from '../components/PosterCard';
import FilterPanel from '../components/FilterPanel';
import { Loading, ErrorState } from '../components/Loading';

export default function Discover() {
  const { type = 'movie' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isMovie = type === 'movie';
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [applied, setApplied] = useState({ sort_by: location.search.includes('sort=top') ? 'vote_average.desc' : 'popularity.desc' });
  const [drawer, setDrawer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { connected, meta, setConnectOpen } = useApp();
  const activeCount = Object.entries(applied).filter(([k, v]) => k === 'include_adult' ? (v === true || v === 'true') : !['sort_by', 'watch_region'].includes(k) && v !== '' && v !== false && !(Array.isArray(v) && !v.length)).length;
  const title = isMovie ? 'Movies' : 'TV shows';
  const load = (nextPage = page, filters = applied) => {
    setLoading(true); setError('');
    discover(type, filters, nextPage).then((res) => { setItems(res.results || []); setPage(res.page || nextPage); setTotalPages(Math.min(res.total_pages || 1, 500)); setTotalResults(res.total_results || 0); })
      .catch((e) => setError(e.message)).finally(() => setLoading(false));
  };
  useEffect(() => { const initial = { sort_by: location.search.includes('sort=top') ? 'vote_average.desc' : 'popularity.desc' }; setApplied(initial); setPage(1); if (connected) load(1, initial); else setLoading(false); }, [type, connected, location.search]);
  const apply = (filters) => { setApplied(filters); setPage(1); setDrawer(false); load(1, filters); };
  const genres = isMovie ? meta.movieGenres : meta.tvGenres;
  const genreNames = (applied.with_genres || '').split('|').filter(Boolean).map((id) => genres.find((g) => g.id === Number(id))?.name).filter(Boolean);
  const removeGenre = (name) => { const ids = (applied.with_genres || '').split('|').filter((id) => genres.find((g) => g.id === Number(id))?.name !== name); const next = { ...applied, with_genres: ids.join('|') }; if (!next.with_genres) delete next.with_genres; apply(next); };
  const clear = () => apply({ sort_by: 'popularity.desc' });
  if (!connected) return <div className="page-shell connect-needed"><div className="empty-art"><Film size={30}/><Sparkles size={16}/></div><p className="eyebrow">FIRST THINGS FIRST</p><h1>Plug into the movieverse.</h1><p>Connect your TMDB credentials to unlock live discovery and advanced filters.</p><button className="primary-button" onClick={() => setConnectOpen(true)}>Connect TMDB</button></div>;
  return <main className="page-shell discover-page"><div className="page-heading-row"><div><div className="eyebrow">THE FILMBUZZ CATALOG</div><h1>{isMovie ? <><Film size={28}/> Movie discovery</> : <><Tv size={28}/> TV discovery</>}</h1><p>Good stories are out there. Let's find yours.</p></div><button className="filter-trigger" onClick={() => setDrawer(true)}><SlidersHorizontal size={17}/> Filters {activeCount > 0 && <span>{activeCount}</span>}</button></div>
    <div className="discover-toolbar"><div className="result-count"><LayoutGrid size={15}/><strong>{totalResults.toLocaleString()}</strong> titles to explore</div><div className="toolbar-sort"><span>Sorted by</span><strong>{(applied.sort_by || '').replace('.desc','').replace('.asc','').replaceAll('_',' ')}</strong></div></div>
    {(genreNames.length > 0 || activeCount > 0) && <div className="active-filters">{genreNames.map((name) => <button key={name} onClick={() => removeGenre(name)}>{name}<X size={12}/></button>)}{activeCount > genreNames.length && <span>{activeCount - genreNames.length} more filters active</span>}<button className="clear-filters" onClick={clear}>Clear all</button></div>}
    {error ? <ErrorState error={error} onRetry={() => load(page, applied)}/> : loading ? <Loading label="Finding titles that fit..."/> : items.length ? <><div className="poster-grid">{items.map((item) => <PosterCard key={item.id} item={item} type={type}/>)}</div><div className="pagination"><button className="page-arrow" disabled={page <= 1} onClick={() => { load(page - 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><ChevronLeft size={17}/> Previous</button><span>Page <strong>{page}</strong> of {totalPages.toLocaleString()}</span><button className="page-arrow" disabled={page >= totalPages} onClick={() => { load(page + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Next <ChevronRight size={17}/></button></div></> : <div className="empty-results"><Sparkles size={25}/><h3>No titles found</h3><p>Try removing a filter or broadening your search.</p><button className="secondary-button" onClick={clear}>Reset filters</button></div>}
    {drawer && <FilterPanel type={type} initialFilters={applied} onApply={apply} onClose={() => setDrawer(false)}/>}</main>;
}
