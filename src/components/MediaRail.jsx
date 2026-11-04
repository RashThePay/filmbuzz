import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PosterCard from './PosterCard';
export default function MediaRail({ title, subtitle, items = [], type, seeAll, showType = false }) {
  if (!items?.length) return null;
  return <section className="media-section"><div className="section-head"><div><p className="eyebrow">{subtitle}</p><h2>{title}</h2></div>{seeAll && <Link className="text-link" to={seeAll}>Explore all <ChevronRight size={15}/></Link>}</div><div className="poster-rail">{items.map((item) => <PosterCard key={`${type || item.media_type}-${item.id}`} item={item} type={type} showType={showType}/>)}</div></section>;
}
