import React from 'react';
import { Link } from 'react-router-dom';
import { Clapperboard, ArrowUpRight } from 'lucide-react';
export default function Footer() {
  return <footer className="site-footer"><div className="footer-main"><Link to="/" className="brand"><span className="brand-mark"><Clapperboard size={18} /></span><span>film<span className="brand-accent">buzz</span><i>.</i></span></Link><p>Stories worth staying up for.</p><div className="footer-links"><Link to="/discover/movie">Explore movies <ArrowUpRight size={13}/></Link><Link to="/discover/tv">Explore TV <ArrowUpRight size={13}/></Link></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Filmbuzz</span><span>This product uses the <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">TMDB API</a> but is not endorsed or certified by TMDB.</span><span>Streaming data powered by JustWatch.</span></div></footer>;
}
