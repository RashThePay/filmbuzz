import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, Sparkles, TrendingUp, Film, Tv } from 'lucide-react';
import { tmdb, backdrop } from '../lib/api';
import { titleOf, yearOf } from '../lib/utils';
import { useApp } from '../AppContext';
import MediaRail from '../components/MediaRail';
import { Loading, ErrorState } from '../components/Loading';

export default function Home() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { connected, setConnectOpen } = useApp();
  const load = () => {
    setLoading(true); setError('');
    Promise.all([
      tmdb('/trending/all/week'), tmdb('/movie/popular'), tmdb('/tv/popular'),
      tmdb('/movie/top_rated'), tmdb('/tv/top_rated'), tmdb('/movie/now_playing'),
    ]).then(([trending, movies, tv, topMovies, topTv, nowPlaying]) => setData({ trending: (trending.results || []).filter((item) => item.media_type !== 'person'), movies: movies.results || [], tv: tv.results || [], topMovies: topMovies.results || [], topTv: topTv.results || [], nowPlaying: nowPlaying.results || [] }))
      .catch((e) => setError(e.message)).finally(() => setLoading(false));
  };
  useEffect(() => { if (connected) load(); else setLoading(false); }, [connected]);
  const hero = data?.trending?.find((x) => x.backdrop_path && x.overview) || data?.trending?.[0];
  if (loading) return <Loading label="Curating your next watch..."/>;
  if (error) return <div className="page-shell"><ErrorState error={error} onRetry={load}/></div>;
  if (!connected) return <div className="welcome-screen"><div className="welcome-orb orb-a"/><div className="welcome-orb orb-b"/><div className="welcome-content"><div className="welcome-icon"><Film size={26}/><Sparkles size={15}/></div><p className="eyebrow">YOUR NEXT FAVORITE STARTS HERE</p><h1>Find the story<br/><span>you’ll love.</span></h1><p className="welcome-copy">A whole universe of movies and shows, one very good rabbit hole. Connect TMDB to start exploring.</p><button className="primary-button welcome-cta" onClick={() => setConnectOpen(true)}>Connect TMDB <ArrowRight size={17}/></button><div className="welcome-foot"><span><Film size={14}/> Movies</span><span><Tv size={14}/> TV shows</span><span><TrendingUp size={14}/> What's trending</span></div></div></div>;
  return <>
    {hero && <section className="hero-feature" style={{ backgroundImage: `linear-gradient(90deg, rgba(8,10,15,.97) 0%, rgba(8,10,15,.82) 34%, rgba(8,10,15,.24) 75%), linear-gradient(0deg, #090b10 0%, transparent 34%), url(${backdrop(hero.backdrop_path)})` }}><div className="hero-inner"><div className="hero-copy"><div className="hero-kicker"><span className="kicker-dot"/> THIS WEEK'S BUZZ <span className="kicker-line"/></div><h1>{titleOf(hero)}</h1><div className="hero-meta"><span className="hero-rating">★ {hero.vote_average?.toFixed(1) || '—'}</span><span>{yearOf(hero)}</span><span className="hero-type">{hero.media_type === 'tv' ? 'SERIES' : 'MOVIE'}</span></div><p>{hero.overview}</p><div className="hero-actions"><Link className="primary-button" to={`/title/${hero.media_type === 'tv' ? 'tv' : 'movie'}/${hero.id}`}><Play size={16} fill="currentColor"/> Explore title</Link><Link className="quiet-button" to="/discover/movie">Browse everything <ArrowRight size={15}/></Link></div></div><div className="hero-side-note"><span>01 / 06</span><span className="side-note-rule"/><span>EDITOR'S RADAR</span></div></div></section>}
    <main className="page-shell home-content"><div className="quick-discovery"><div className="quick-copy"><span className="quick-spark"><Sparkles size={15}/></span><div><strong>What are you in the mood for?</strong><span>Follow a genre, chase a rating, or let curiosity win.</span></div></div><div className="quick-links"><Link to="/discover/movie"><Film size={15}/> Movies <ArrowRight size={14}/></Link><Link to="/discover/tv"><Tv size={15}/> TV shows <ArrowRight size={14}/></Link></div></div>
      <MediaRail title="Trending this week" subtitle="THE INTERNET IS TALKING" items={data?.trending || []} showType/>
      <MediaRail title="Popular movies" subtitle="BIG SCREEN ENERGY" items={data?.movies || []} type="movie" seeAll="/discover/movie"/>
      <MediaRail title="Popular on the small screen" subtitle="YOUR NEXT BINGE" items={data?.tv || []} type="tv" seeAll="/discover/tv"/>
      <MediaRail title="Critics & fans agree" subtitle="THE HIGHEST RATED" items={data?.topMovies || []} type="movie" seeAll="/discover/movie?sort=top"/>
      <MediaRail title="Critically acclaimed series" subtitle="SERIES WORTH THE INVESTMENT" items={data?.topTv || []} type="tv" seeAll="/discover/tv"/>
      <MediaRail title="Now playing" subtitle="FRESH FROM THE CINEMA" items={data?.nowPlaying || []} type="movie" seeAll="/discover/movie"/>
    </main>
  </>;
}
