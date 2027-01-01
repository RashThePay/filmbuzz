import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, BookmarkCheck, CalendarDays, Clock3, Play, Star, ExternalLink, Users, Tv, Film, ChevronRight } from 'lucide-react';
import { titleDetails, seasonDetails, image, backdrop } from '../lib/api';
import { formatRuntime, formatNumber, titleOf, yearOf } from '../lib/utils';
import { useApp } from '../AppContext';
import PosterCard from '../components/PosterCard';
import { Loading, ErrorState } from '../components/Loading';

export default function Title() {
  const { type, id } = useParams();
  const isTv = type === 'tv';
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAllCast, setShowAllCast] = useState(false);
  const [seasonData, setSeasonData] = useState({});
  const [seasonLoading, setSeasonLoading] = useState({});
  const { connected, watchlist, toggleWatchlist, setConnectOpen } = useApp();
  const load = () => { setLoading(true); setError(''); titleDetails(type, id).then(setData).catch((e) => setError(e.message)).finally(() => setLoading(false)); };
  useEffect(() => { if (connected) load(); else setLoading(false); }, [type, id, connected]);
  useEffect(() => {
    if (!connected || type !== 'tv' || !data?.seasons?.length) return;
    const controller = new AbortController();
    data.seasons.forEach((season) => {
      const seasonNumber = season.season_number;
      setSeasonLoading((current) => ({ ...current, [seasonNumber]: true }));
      seasonDetails(type, id, seasonNumber, controller.signal)
        .then((details) => setSeasonData((current) => ({ ...current, [seasonNumber]: details })))
        .catch((error) => {
          if (error.name !== 'AbortError') {
            setSeasonData((current) => ({ ...current, [seasonNumber]: { episodes: [] } }));
          }
        })
        .finally(() => setSeasonLoading((current) => ({ ...current, [seasonNumber]: false })));
    });
    return () => controller.abort();
  }, [connected, type, id, data]);
  if (!connected) return <div className="page-shell connect-needed"><div className="empty-art"><Film size={30} /></div><p className="eyebrow">CONNECT TO EXPLORE</p><h1>This title is waiting.</h1><p>Connect TMDB to see the full details, cast, crew, and related titles.</p><button className="primary-button" onClick={() => setConnectOpen(true)}>Connect TMDB</button></div>;
  if (loading) return <Loading label="Rolling out the red carpet..." />;
  if (error) return <div className="page-shell"><ErrorState error={error} onRetry={load} /></div>;
  if (!data) return null;
  const title = titleOf(data);
  const saved = watchlist.some((x) => x.key === `${type}-${data.id}`);
  const year = yearOf(data);
  const credits = data.credits || {};
  const cast = credits.cast || [];
  const crew = (credits.crew || []).filter((x) => ['Director', 'Writer', 'Screenplay', 'Creator', 'Executive Producer'].includes(x.job) || x.department === 'Writing').slice(0, 8);
  const trailer = (data.videos?.results || []).find((x) => x.site === 'YouTube' && ['Trailer', 'Teaser'].includes(x.type) && x.official) || (data.videos?.results || []).find((x) => x.site === 'YouTube' && ['Trailer', 'Teaser'].includes(x.type));
  const providerRegion = data['watch/providers']?.results || {};
  const countryCode = navigator.language?.split('-')[1] || 'US';
  const providers = providerRegion[countryCode];
  const recommendations = data.recommendations?.results?.length ? data.recommendations.results : data.similar?.results || [];
  const genres = data.genres || [];
  const date = data.release_date || data.first_air_date;
  const networks = data.networks || [];
  return <main className="title-page">
    <section className="title-backdrop" style={{ backgroundImage: `linear-gradient(90deg, rgba(8,10,15,.98) 0%, rgba(8,10,15,.88) 36%, rgba(8,10,15,.50) 72%, rgba(8,10,15,.45) 100%), linear-gradient(0deg, #090b10 0%, transparent 34%), url(${backdrop(data.backdrop_path)})` }}>
      <div className="title-hero-inner"><Link className="back-link" to={`/discover/${type}`}><ArrowLeft size={15} /> Back to browsing</Link><div className="title-hero-content"><div className="title-poster-wrap">{data.poster_path ? <img className="title-poster" src={image(data.poster_path, 'w500')} alt={title} /> : <div className="poster-fallback title-poster"><Film size={34} /></div>}<button className={`title-save ${saved ? 'saved' : ''}`} onClick={() => toggleWatchlist(data, type)}>{saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />} {saved ? 'In my list' : 'Add to my list'}</button></div><div className="title-intro"><div className="eyebrow"><span className="kicker-dot" /> {isTv ? 'SERIES SPOTLIGHT' : 'FEATURED FILM'}</div><h1>{title}</h1>{data.original_title && data.original_title !== title && <p className="original-title">{data.original_title}</p>}<div className="title-meta-row"><span className="score-large"><Star size={17} fill="currentColor" /> {data.vote_average?.toFixed(1) || '—'} <small>/ 10</small></span><span>{year}</span>{date && <span><CalendarDays size={14} /> {date}</span>}{isTv ? <span><Tv size={14} /> {data.number_of_seasons} season{data.number_of_seasons === 1 ? '' : 's'}</span> : <span><Clock3 size={14} /> {formatRuntime(data.runtime)}</span>}</div><div className="title-genres">{genres.map((g) => <span key={g.id}>{g.name}</span>)}</div><p className="title-overview">{data.overview || 'No overview is available for this title yet.'}</p>{data.tagline && <p className="title-tagline">“{data.tagline}”</p>}<div className="title-actions">
        {!isTv ?
          <a className="primary-button" href={`https://bingeapi.st/embed/movie/${id}`} target="_blank" rel="noreferrer"><Play size={15} fill="currentColor" /> Watch Now</a>
          :
          <a className="primary-button" href={`#episodes`} ><Play size={15} fill="currentColor" /> Watch Now</a>
        }
        {trailer && <a className="quiet-button" href={`https://www.youtube.com/watch?v=${trailer.key}`} target="_blank" rel="noreferrer"><Play size={15} fill="currentColor" /> Watch trailer</a>}{data.homepage && <a className="quiet-button" href={data.homepage} target="_blank" rel="noreferrer">Official site <ExternalLink size={14} /></a>}</div></div></div><div className="title-side-stats"><div><strong>{formatNumber(data.popularity)}</strong><span>POPULARITY</span></div><div><strong>{formatNumber(data.vote_count)}</strong><span>VOTES</span></div></div></div>
    </section>
    <div className="page-shell title-content"><div className="title-main-grid"><div className="title-main-column">
      <section className="detail-section"><div className="detail-section-heading"><div><p className="eyebrow">THE PEOPLE BEHIND IT</p><h2>Cast & crew</h2></div><span className="subtle-count">{cast.length} cast members</span></div>{cast.length ? <div className="cast-grid">{(showAllCast ? cast : cast.slice(0, 8)).map((person) => <div className="cast-person" key={person.cast_id || person.credit_id}><div className="person-avatar">{person.profile_path ? <img src={image(person.profile_path, 'w185')} alt={person.name} /> : <Users size={20} />}</div><div><strong>{person.name}</strong><span>{person.character || person.known_for_department}</span></div></div>)}</div> : <p className="muted-copy">No cast information available.</p>}{cast.length > 8 && <button className="expand-link" onClick={() => setShowAllCast(!showAllCast)}>{showAllCast ? 'Show less' : `See all ${cast.length} cast members`} <ChevronRight size={14} /></button>}</section>
      {crew.length > 0 && <section className="detail-section"><div className="detail-section-heading"><div><p className="eyebrow">BEHIND THE SCENES</p><h2>Key crew</h2></div></div><div className="crew-grid">{crew.slice(0, 6).map((person) => <div className="crew-person" key={person.credit_id}><span>{person.job}</span><strong>{person.name}</strong></div>)}</div></section>}
      {isTv && data.seasons?.length > 0 &&
        <section className="detail-section">
          <div className="detail-section-heading">
            <div>
              <p className="eyebrow">THE STORY SO FAR</p>
              <h2>Seasons</h2>
            </div>
            <span className="subtle-count">{data.number_of_episodes || '—'} episodes</span></div>
          <div className="season-list">{data.seasons.map((season) => {
            const seasonNumber = season.season_number;
            const episodes = seasonData[seasonNumber]?.episodes || [];
            return <article className="season-card" key={season.id}>
              <div className="season-card-header">
                <div className="season-thumb">{season.poster_path ? <img src={image(season.poster_path, 'w185')} alt={season.name} /> : <Tv size={22} />}</div>
                <div className="season-card-summary">
                  <div className="season-card-title"><h3>{season.name}</h3>{season.vote_average > 0 && <span className="season-rating"><Star size={12} fill="currentColor" /> {season.vote_average.toFixed(1)}</span>}</div>
                  <p>{season.episode_count} episode{season.episode_count === 1 ? '' : 's'} · {season.air_date?.slice(0, 4) || 'Release date unknown'}</p>
                  {season.overview && <span className="season-overview">{season.overview}</span>}
                </div>
              </div>
              <div id={seasonNumber === data.seasons[0]?.season_number ? 'episodes' : undefined} className="season-episodes">
                {seasonLoading[seasonNumber] && <p className="muted-copy episode-status">Loading episodes...</p>}
                {!seasonLoading[seasonNumber] && episodes.length === 0 && <p className="muted-copy episode-status">No episode details available.</p>}
                {episodes.map((episode) => (
                  <a key={episode.id} href={`https://bingeapi.st/embed/tv/${id}/${seasonNumber}/${episode.episode_number}`} target="_blank" rel="noreferrer" className="episode-card">
                    <div className="episode-still">{episode.still_path ? <img src={image(episode.still_path, 'w300')} alt="" /> : <div className="episode-still-fallback"><Play size={22} fill="currentColor" /></div>}
                      <div className="episode-number">{String(episode.episode_number).padStart(2, '0')}</div>
                      <span className="episode-hover-play"><Play size={17} fill="currentColor" /></span>
                    </div>
                    <div className="episode-overlay">
                      <div className="episode-heading"><span>EPISODE {episode.episode_number}</span>{episode.runtime && <small>{episode.runtime}m</small>}</div>
                      <strong>{episode.name || `Episode ${episode.episode_number}`}</strong>
                      <div className="episode-footer">
                        {episode.overview && <p>{episode.overview}</p>}
                        <small>{episode.air_date || 'Air date unavailable'}</small><span>Watch episode <ChevronRight size={12} /></span></div>
                    </div>
                  </a>
                ))}
              </div>
            </article>;
          })}</div></section>}
      <section className="detail-section"><div className="detail-section-heading"><div><p className="eyebrow">KEEP EXPLORING</p><h2>You might also like</h2></div></div>{recommendations.length ? <div className="recommendation-grid">{recommendations.slice(0, 6).map((item) => <PosterCard key={item.id} item={item} type={type} />)}</div> : <p className="muted-copy">No recommendations available yet.</p>}</section>
    </div><aside className="title-sidebar"><div className="info-card"><p className="eyebrow">AT A GLANCE</p><div className="info-line"><span>Original language</span><strong>{(data.original_language || '—').toUpperCase()}</strong></div>{data.status && <div className="info-line"><span>Status</span><strong>{data.status}</strong></div>}{data.budget > 0 && <div className="info-line"><span>Budget</span><strong>${formatNumber(data.budget)}</strong></div>}{data.revenue > 0 && <div className="info-line"><span>Revenue</span><strong>${formatNumber(data.revenue)}</strong></div>}{data.production_countries?.length > 0 && <div className="info-line"><span>Production</span><strong>{data.production_countries.map((c) => c.iso_3166_1).join(', ')}</strong></div>}{networks.length > 0 && <div className="network-list"><span>Networks</span><div>{networks.map((n) => n.logo_path ? <img key={n.id} title={n.name} src={image(n.logo_path, 'w185')} alt={n.name} /> : <strong key={n.id}>{n.name}</strong>)}</div></div>}</div>
        {providers && <div className="info-card provider-card"><p className="eyebrow">WHERE TO WATCH</p><h3>Available in {countryCode}</h3>{['flatrate', 'free', 'ads', 'rent', 'buy'].map((kind) => providers[kind]?.length > 0 && <div className="watch-kind" key={kind}><span>{kind === 'flatrate' ? 'Stream' : kind === 'free' ? 'Free' : kind === 'ads' ? 'With ads' : kind === 'rent' ? 'Rent' : 'Buy'}</span><div>{providers[kind].slice(0, 5).map((p) => <img title={p.provider_name} key={p.provider_id} src={image(p.logo_path, 'w92')} alt={p.provider_name} />)}</div></div>)}{providers.link && <a href={providers.link} className="provider-link" target="_blank" rel="noreferrer">See availability <ExternalLink size={12} /></a>}<small>Streaming data powered by JustWatch.</small></div>}
        {data.production_companies?.length > 0 && <div className="info-card"><p className="eyebrow">PRODUCTION COMPANIES</p><div className="company-list">{data.production_companies.slice(0, 5).map((c) => <span key={c.id}>{c.name}</span>)}</div></div>}
      </aside></div></div>
  </main>;
}
