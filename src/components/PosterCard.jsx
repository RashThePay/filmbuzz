import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookmarkCheck, Star, Play } from 'lucide-react';
import { image } from '../lib/api';
import { titleOf, yearOf, mediaTypeOf } from '../lib/utils';
import { useApp } from '../AppContext';

export default function PosterCard({ item, type, compact = false, showType = false }) {
  const mediaType = type || mediaTypeOf(item);
  const { watchlist, toggleWatchlist } = useApp();
  const saved = watchlist.some((x) => x.key === `${mediaType}-${item.id}`);
  return <article className={`poster-card ${compact ? 'compact' : ''}`}>
    <Link to={`/title/${mediaType}/${item.id}`} className="poster-link">
      <div className="poster-art">
        {item.poster_path ? <img src={image(item.poster_path, 'w500')} alt={titleOf(item)} loading="lazy"/> : <div className="poster-fallback"><Play size={28}/><span>{titleOf(item)}</span></div>}
        <div className="poster-hover"><span>View details <span>↗</span></span></div>
        {item.vote_average > 0 && <span className="rating-badge"><Star size={11} fill="currentColor"/> {item.vote_average.toFixed(1)}</span>}
      </div>
      <div className="poster-meta"><h3>{titleOf(item)}</h3><div className="poster-sub"><span>{yearOf(item)}</span>{showType && <span className="type-pill">{mediaType === 'tv' ? 'TV' : 'FILM'}</span>}</div></div>
    </Link>
    <button className={`save-card ${saved ? 'is-saved' : ''}`} onClick={() => toggleWatchlist(item, mediaType)} aria-label={saved ? 'Remove from list' : 'Add to list'} title={saved ? 'Remove from my list' : 'Add to my list'}>{saved ? <BookmarkCheck size={16}/> : <Bookmark size={16}/>}</button>
  </article>;
}
