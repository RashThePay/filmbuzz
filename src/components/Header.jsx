import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, Clapperboard, Bookmark, SlidersHorizontal, Menu, X, Settings2, Sparkles } from 'lucide-react';
import { useApp } from '../AppContext';

export default function Header() {
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const { watchlist, connected, setConnectOpen } = useApp();
  const submit = (e) => { e.preventDefault(); if (query.trim()) { navigate(`/search?q=${encodeURIComponent(query.trim())}`); setQuery(''); setMobileOpen(false); } };
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand" aria-label="Filmbuzz home"><span className="brand-mark"><Clapperboard size={20} strokeWidth={2.5} /></span><span>film<span className="brand-accent">buzz</span><i>.</i></span></Link>
        <nav className={`main-nav ${mobileOpen ? 'open' : ''}`}>
          <NavLink to="/discover/movie" onClick={() => setMobileOpen(false)}>Movies</NavLink>
          <NavLink to="/discover/tv" onClick={() => setMobileOpen(false)}>TV Shows</NavLink>
          <NavLink to="/watchlist" onClick={() => setMobileOpen(false)}>My list <span className="nav-count">{watchlist.length}</span></NavLink>
        </nav>
        <div className="header-actions">
          <form className="header-search" onSubmit={submit}>
            <button type="button" className="header-search-icon" aria-label="Open search" onClick={() => navigate("/search")}><Search size={16} /></button><input aria-label="Search movies and shows" placeholder="Search titles, people..." value={query} onChange={(e) => setQuery(e.target.value)} /><kbd>↵</kbd>
          </form>
          <button className="icon-button connect-button" title={connected ? 'TMDB settings' : 'Connect TMDB'} onClick={() => setConnectOpen(true)}><Settings2 size={18} /><span className="connect-dot" data-connected={connected ? 'true' : 'false'} /></button>
          <button className="icon-button mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">{mobileOpen ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </div>
    </header>
  );
}
