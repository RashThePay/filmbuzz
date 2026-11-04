import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search as SearchIcon, X, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { searchAll } from '../lib/api';
import { useApp } from '../AppContext';
import PosterCard from '../components/PosterCard';
import { Loading, ErrorState } from '../components/Loading';

export default function Search() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const query = params.get('q') || '';
  const [input, setInput] = useState(query);
  const [results, setResults] = useState([]);
  const [people, setPeople] = useState([]);
  const [page, setPage] = useState(Number(params.get('page')) || 1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const { connected, setConnectOpen } = useApp();
  const load = (p = 1) => {
    if (!query.trim() || !connected) return;
    setLoading(true); setError('');
    searchAll(query, p).then((res) => {
      const all = res.results || [];
      setResults(all.filter((x) => x.media_type !== 'person'));
      setPeople(all.filter((x) => x.media_type === 'person').slice(0, 5));
      setPage(res.page || p); setTotalPages(Math.min(res.total_pages || 1, 500)); setTotalResults(res.total_results || 0);
    }).catch((e) => setError(e.message)).finally(() => setLoading(false));
  };
  useEffect(() => { const initialPage = Number(params.get('page')) || 1; setInput(query); setPage(initialPage); if (query) load(initialPage); }, [query, connected]);
  const submit = (e) => { e.preventDefault(); if (input.trim()) navigate(`/search?q=${encodeURIComponent(input.trim())}`); };
  const visibleResults = results.filter((x) => filter === 'all' || x.media_type === filter);
  if (!connected) return <main className="page-shell search-page"><div className="connect-needed"><div className="empty-art"><SearchIcon size={27}/></div><p className="eyebrow">CONNECT TO SEARCH</p><h1>Search the universe.</h1><p>Connect TMDB to search across movies, series, cast, and crew.</p><button className="primary-button" onClick={() => setConnectOpen(true)}>Connect TMDB</button></div></main>;
  return <main className="page-shell search-page"><div className="search-heading"><p className="eyebrow">FIND YOUR NEXT OBSESSION</p><h1>Search the <span>universe.</span></h1><form className="large-search" onSubmit={submit}><SearchIcon size={20}/><input autoFocus value={input} onChange={(e) => setInput(e.target.value)} placeholder="A title, actor, director..."/><button type="submit">Search</button>{input && <button type="button" className="search-clear" onClick={() => setInput('')}><X size={15}/></button>}</form>{query && <p className="search-summary">Showing results for <strong>“{query}”</strong></p>}</div>
    {!query ? <div className="empty-results search-empty"><Sparkles size={27}/><h3>What are we looking for?</h3><p>Search movies, series, actors, directors, and more.</p></div> : error ? <ErrorState error={error} onRetry={() => load(page)}/> : loading ? <Loading label={`Searching for “${query}”...`}/> : <>
      <div className="search-filter-row"><div className="result-count">{totalResults.toLocaleString()} total matches</div><div className="segmented-tabs"><button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All titles</button><button className={filter === 'movie' ? 'active' : ''} onClick={() => setFilter('movie')}>Movies</button><button className={filter === 'tv' ? 'active' : ''} onClick={() => setFilter('tv')}>TV</button></div></div>
      {people.length > 0 && filter === 'all' && <div className="people-strip"><span className="field-label">PEOPLE MATCHES</span>{people.map((p) => <div className="person-search-chip" key={p.id}><div>{p.profile_path ? <img src={`https://image.tmdb.org/t/p/w92${p.profile_path}`} alt=""/> : <span>{p.name?.slice(0,1)}</span>}</div><strong>{p.name}</strong><small>{p.known_for_department}</small></div>)}</div>}
      {visibleResults.length ? <><div className="poster-grid">{visibleResults.map((item) => <PosterCard key={`${item.media_type}-${item.id}`} item={item} type={item.media_type}/>)}</div><div className="pagination"><button className="page-arrow" disabled={page <= 1} onClick={() => { load(page - 1); setParams({ q: query, page: String(page - 1) }); }}><ChevronLeft size={17}/> Previous</button><span>Page <strong>{page}</strong> of {totalPages.toLocaleString()}</span><button className="page-arrow" disabled={page >= totalPages} onClick={() => { load(page + 1); setParams({ q: query, page: String(page + 1) }); }}>Next <ChevronRight size={17}/></button></div></> : <div className="empty-results"><SearchIcon size={24}/><h3>No titles found</h3><p>Try another title or switch the result type.</p></div>}
    </>}</main>;
}
