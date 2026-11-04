import React from 'react';
import { Bookmark, Sparkles } from 'lucide-react';
import { useApp } from '../AppContext';
import PosterCard from '../components/PosterCard';
export default function Watchlist() {
  const { watchlist } = useApp();
  return <main className="page-shell watchlist-page"><div className="page-heading-row"><div><p className="eyebrow">SAVED FOR A GOOD NIGHT IN</p><h1><Bookmark size={27}/> My list</h1><p>Your personal queue of stories worth your time.</p></div><span className="watchlist-total">{watchlist.length} {watchlist.length === 1 ? 'title' : 'titles'}</span></div>{watchlist.length ? <div className="poster-grid">{watchlist.map((item) => <PosterCard key={item.key} item={item} type={item.type}/>)}</div> : <div className="empty-results watchlist-empty"><Sparkles size={26}/><h3>Your list is a blank page.</h3><p>Tap the bookmark on any title to save it here for later.</p></div>}</main>;
}
