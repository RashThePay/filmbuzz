import React, { useEffect, useMemo, useState } from 'react';
import { X, SlidersHorizontal, RotateCcw, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { useApp } from '../AppContext';
import { tmdb } from '../lib/api';

const movieSort = [
  ['popularity.desc', 'Most popular'], ['popularity.asc', 'Least popular'], ['release_date.desc', 'Newest releases'], ['release_date.asc', 'Oldest releases'],
  ['revenue.desc', 'Highest revenue'], ['revenue.asc', 'Lowest revenue'], ['primary_release_date.desc', 'Recently released'], ['primary_release_date.asc', 'Release date (oldest)'],
  ['original_title.asc', 'Title A–Z'], ['original_title.desc', 'Title Z–A'], ['vote_average.desc', 'Highest rated'], ['vote_average.asc', 'Lowest rated'], ['vote_count.desc', 'Most voted'], ['vote_count.asc', 'Least voted'],
];
const tvSort = [['popularity.desc','Most popular'],['popularity.asc','Least popular'],['first_air_date.desc','Newest premieres'],['first_air_date.asc','Oldest premieres'],['name.asc','Title A–Z'],['name.desc','Title Z–A'],['original_name.asc','Original title A–Z'],['original_name.desc','Original title Z–A'],['vote_average.desc','Highest rated'],['vote_average.asc','Lowest rated'],['vote_count.desc','Most voted'],['vote_count.asc','Least voted']];
const defaultFilters = { sort_by: 'popularity.desc', include_adult: 'false', vote_average_gte: '', vote_average_lte: '', vote_count_gte: '', vote_count_lte: '', runtime_gte: '', runtime_lte: '', date_from: '', date_to: '', year: '', language: '', region: '', watch_region: (typeof navigator !== 'undefined' ? navigator.language?.split('-')[1] : '') || 'US', certification: '', certification_country: 'US', providers: [], monetization: [], genres: [], with_keywords: '', without_keywords: '', with_people: '', with_companies: '', without_companies: '', with_origin_country: '', with_cast: '', with_crew: '', with_release_type: '', without_genres: [], without_watch_providers: '', release_date_gte: '', release_date_lte: '', certification_gte: '', certification_lte: '', primary_release_year: '', with_status: '', with_type: '', with_networks: '', timezone: '', include_null_first_air_dates: 'false', screened_theatrically: 'false', include_video: 'false', air_date_gte: '', air_date_lte: '', first_air_date_year: '' };
function hydrateFilters(input = {}) {
  const f = { ...defaultFilters, ...input };
  const take = (api, local) => { if (input[api] !== undefined) f[local] = input[api]; };
  take('vote_average.gte', 'vote_average_gte'); take('vote_average.lte', 'vote_average_lte'); take('vote_count.gte', 'vote_count_gte'); take('vote_count.lte', 'vote_count_lte');
  take('with_runtime.gte', 'runtime_gte'); take('with_runtime.lte', 'runtime_lte'); take('with_original_language', 'language');
  take('primary_release_date.gte', 'date_from'); take('primary_release_date.lte', 'date_to');
  take('first_air_date.gte', 'date_from'); take('first_air_date.lte', 'date_to');
  take('air_date.gte', 'air_date_gte'); take('air_date.lte', 'air_date_lte');
  take('with_genres', 'genres'); take('without_genres', 'without_genres'); take('with_watch_providers', 'providers'); take('without_watch_providers', 'without_watch_providers'); take('with_watch_monetization_types', 'monetization');
  take('with_origin_country', 'with_origin_country'); take('with_companies', 'with_companies'); take('without_companies', 'without_companies');
  take('with_keywords', 'with_keywords'); take('without_keywords', 'without_keywords'); take('with_people', 'with_people'); take('with_cast', 'with_cast'); take('with_crew', 'with_crew');
  take('with_status', 'with_status'); take('with_type', 'with_type'); take('with_networks', 'with_networks'); take('with_release_type', 'with_release_type');
  take('certification', 'certification'); take('certification_country', 'certification_country'); take('region', 'region'); take('watch_region', 'watch_region');
  take('year', 'year'); take('primary_release_year', 'primary_release_year'); take('first_air_date_year', 'first_air_date_year'); take('release_date.gte', 'release_date_gte'); take('release_date.lte', 'release_date_lte'); take('certification.gte', 'certification_gte'); take('certification.lte', 'certification_lte'); take('include_adult', 'include_adult'); take('include_video', 'include_video');
  take('include_null_first_air_dates', 'include_null_first_air_dates'); take('screened_theatrically', 'screened_theatrically'); take('timezone', 'timezone');
  ['genres','providers','monetization','without_genres'].forEach((key) => { if (!Array.isArray(f[key])) f[key] = String(f[key] || '').split('|').filter(Boolean).map((v) => key === 'genres' || key === 'providers' || key === 'without_genres' ? Number(v) : v); });
  if (typeof f.include_adult === 'boolean') f.include_adult = String(f.include_adult);
  if (typeof f.include_video === 'boolean') f.include_video = String(f.include_video);
  if (typeof f.include_null_first_air_dates === 'boolean') f.include_null_first_air_dates = String(f.include_null_first_air_dates);
  if (typeof f.screened_theatrically === 'boolean') f.screened_theatrically = String(f.screened_theatrically);
  return f;
}

function Section({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return <section className="filter-section"><button type="button" className="filter-section-head" onClick={() => setOpen(!open)}><span>{title}</span>{open ? <ChevronUp size={15}/> : <ChevronDown size={15}/>}</button>{open && <div className="filter-section-body">{children}</div>}</section>;
}
function RangeField({ label, min, max, onMin, onMax, minPlaceholder = 'Any', maxPlaceholder = 'Any', step = '1' }) {
  return <div className="range-field"><span className="field-label">{label}</span><div className="range-inputs"><input type="number" min="0" step={step} placeholder={minPlaceholder} value={min} onChange={(e) => onMin(e.target.value)}/><span>to</span><input type="number" min="0" step={step} placeholder={maxPlaceholder} value={max} onChange={(e) => onMax(e.target.value)}/></div></div>;
}
function SelectField({ label, value, onChange, options, placeholder = 'Any' }) {
  return <label className="filter-field"><span className="field-label">{label}</span><select value={value || ''} onChange={(e) => onChange(e.target.value)}><option value="">{placeholder}</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
}
function TextField({ label, value, onChange, placeholder = 'Enter value' }) {
  return <label className="filter-field"><span className="field-label">{label}</span><input value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}/></label>;
}

export default function FilterPanel({ type = 'movie', initialFilters = {}, onApply, onClose }) {
  const { meta } = useApp();
  const [f, setF] = useState(() => hydrateFilters(initialFilters));
  const isMovie = type === 'movie';
  const genres = isMovie ? meta.movieGenres : meta.tvGenres;
  const [regionProviders, setRegionProviders] = useState([]);
  const [providerRegionLoaded, setProviderRegionLoaded] = useState(false);
  const providers = providerRegionLoaded ? regionProviders : (isMovie ? meta.movieProviders : meta.tvProviders);
  useEffect(() => {
    let alive = true;
    setProviderRegionLoaded(false);
    if (f.watch_region) tmdb(`/watch/providers/${type}`, { watch_region: f.watch_region }).then((res) => { if (alive) { setRegionProviders(res.results || []); setProviderRegionLoaded(true); } }).catch(() => { if (alive) setProviderRegionLoaded(true); });
    return () => { alive = false; };
  }, [type, f.watch_region]);
  const countries = useMemo(() => (meta.countries || []).slice().sort((a,b) => a.english_name.localeCompare(b.english_name)), [meta.countries]);
  const languages = useMemo(() => (meta.languages || []).slice().sort((a,b) => a.english_name.localeCompare(b.english_name)), [meta.languages]);
  const set = (key, value) => setF((current) => ({ ...current, [key]: value }));
  const toggleArray = (key, value) => setF((current) => ({ ...current, [key]: current[key].includes(value) ? current[key].filter((x) => x !== value) : [...current[key], value] }));
  const certList = (isMovie ? meta.movieCerts : meta.tvCerts)?.[f.certification_country] || [];
  const certificationOptions = certList.map((x) => [x.certification, x.certification ? `${x.certification}${x.meaning ? ` — ${x.meaning}` : ''}` : 'Unrated']).filter((x) => x[0]);

  const apply = () => {
    const p = { sort_by: f.sort_by || 'popularity.desc', include_adult: f.include_adult };
    if (f.genres.length) p.with_genres = f.genres.join('|');
    if (f.without_genres.length) p.without_genres = f.without_genres.join('|');
    if (f.vote_average_gte) p['vote_average.gte'] = f.vote_average_gte;
    if (f.vote_average_lte) p['vote_average.lte'] = f.vote_average_lte;
    if (f.vote_count_gte) p['vote_count.gte'] = f.vote_count_gte;
    if (f.vote_count_lte) p['vote_count.lte'] = f.vote_count_lte;
    if (f.runtime_gte) p['with_runtime.gte'] = f.runtime_gte;
    if (f.runtime_lte) p['with_runtime.lte'] = f.runtime_lte;
    if (f.language) p.with_original_language = f.language;
    if (f.with_origin_country) p.with_origin_country = f.with_origin_country;
    if ((f.providers.length || f.monetization.length || f.without_watch_providers.trim()) && f.watch_region) p.watch_region = f.watch_region;
    if (f.providers.length) p.with_watch_providers = f.providers.join('|');
    if (f.without_watch_providers.trim()) p.without_watch_providers = f.without_watch_providers.trim();
    if (f.monetization.length) p.with_watch_monetization_types = f.monetization.join('|');
    if (f.with_keywords.trim()) p.with_keywords = f.with_keywords.trim();
    if (f.without_keywords.trim()) p.without_keywords = f.without_keywords.trim();
    if (isMovie && f.with_people.trim()) p.with_people = f.with_people.trim();
    if (f.with_companies.trim()) p.with_companies = f.with_companies.trim();
    if (f.without_companies.trim()) p.without_companies = f.without_companies.trim();
    if (isMovie && f.with_cast.trim()) p.with_cast = f.with_cast.trim();
    if (isMovie && f.with_crew.trim()) p.with_crew = f.with_crew.trim();
    if (isMovie) {
      if (f.date_from) p['primary_release_date.gte'] = f.date_from;
      if (f.date_to) p['primary_release_date.lte'] = f.date_to;
      if (f.year) p.year = f.year;
      if (f.primary_release_year) p.primary_release_year = f.primary_release_year;
      if (f.region) p.region = f.region;
      if (f.release_date_gte) p['release_date.gte'] = f.release_date_gte;
      if (f.release_date_lte) p['release_date.lte'] = f.release_date_lte;
      if (f.certification || f.certification_gte || f.certification_lte) {
        p.certification_country = f.certification_country;
        p.region = f.region || f.certification_country;
      }
      if (f.certification) p.certification = f.certification;
      if (f.certification_gte) p['certification.gte'] = f.certification_gte;
      if (f.certification_lte) p['certification.lte'] = f.certification_lte;
      if (f.with_release_type) p.with_release_type = f.with_release_type;
      if (f.include_video === 'true') p.include_video = true;
    } else {
      if (f.date_from) p['first_air_date.gte'] = f.date_from;
      if (f.date_to) p['first_air_date.lte'] = f.date_to;
      if (f.first_air_date_year) p.first_air_date_year = f.first_air_date_year;
      if (f.air_date_gte) p['air_date.gte'] = f.air_date_gte;
      if (f.air_date_lte) p['air_date.lte'] = f.air_date_lte;
      if (f.with_status) p.with_status = f.with_status;
      if (f.with_type) p.with_type = f.with_type;
      if (f.with_networks.trim()) p.with_networks = f.with_networks.trim();
      if (f.timezone.trim()) p.timezone = f.timezone.trim();
      if (f.include_null_first_air_dates === 'true') p.include_null_first_air_dates = true;
      if (f.screened_theatrically === 'true') p.screened_theatrically = true;
    }
    onApply(p);
  };
  const reset = () => setF({ ...defaultFilters, sort_by: 'popularity.desc' });

  return <div className="drawer-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><aside className="filter-drawer"><div className="drawer-head"><div><p className="eyebrow">DISCOVERY TOOLS</p><h2>Fine-tune your feed</h2></div><button className="icon-button" onClick={onClose}><X size={20}/></button></div><div className="drawer-body">
    <Section title="Sort & discover"><SelectField label="Sort results by" value={f.sort_by} onChange={(v) => set('sort_by', v)} options={isMovie ? movieSort : tvSort}/><div className="filter-two-col"><TextField label={isMovie ? 'Release year' : 'First air year'} value={isMovie ? f.year : f.first_air_date_year} onChange={(v) => set(isMovie ? 'year' : 'first_air_date_year', v)} placeholder="e.g. 2024"/><SelectField label="Original language" value={f.language} onChange={(v) => set('language', v)} options={languages.map((l) => [l.iso_639_1, l.english_name])}/></div><div className="filter-two-col"><label className="filter-field"><span className="field-label">Date from</span><input type="date" value={f.date_from} onChange={(e) => set('date_from', e.target.value)}/></label><label className="filter-field"><span className="field-label">Date to</span><input type="date" value={f.date_to} onChange={(e) => set('date_to', e.target.value)}/></label></div></Section>
    <Section title="Genres"><span className="field-label provider-label">Include genres</span><div className="genre-chips">{genres.map((genre) => <button type="button" key={genre.id} className={`genre-chip ${f.genres.includes(genre.id) ? 'active' : ''}`} onClick={() => toggleArray('genres', genre.id)}>{genre.name}</button>)}</div><span className="field-label provider-label">Exclude genres</span><div className="genre-chips">{genres.map((genre) => <button type="button" key={genre.id} className={`genre-chip ${f.without_genres.includes(genre.id) ? 'active' : ''}`} onClick={() => toggleArray('without_genres', genre.id)}>{genre.name}</button>)}</div></Section>
    <Section title="Ratings & runtime"><RangeField label="TMDB user score" min={f.vote_average_gte} max={f.vote_average_lte} onMin={(v) => set('vote_average_gte', v)} onMax={(v) => set('vote_average_lte', v)} minPlaceholder="0" maxPlaceholder="10" step="0.1"/><RangeField label="Number of votes" min={f.vote_count_gte} max={f.vote_count_lte} onMin={(v) => set('vote_count_gte', v)} onMax={(v) => set('vote_count_lte', v)} minPlaceholder="Min votes" maxPlaceholder="Max votes"/><RangeField label="Runtime (minutes)" min={f.runtime_gte} max={f.runtime_lte} onMin={(v) => set('runtime_gte', v)} onMax={(v) => set('runtime_lte', v)} minPlaceholder="Min" maxPlaceholder="Max"/></Section>
    <Section title="Where to watch"><div className="filter-two-col"><SelectField label="Streaming region" value={f.watch_region} onChange={(v) => set('watch_region', v)} options={countries.map((c) => [c.iso_3166_1, c.english_name])}/>{isMovie ? <SelectField label="Release region" value={f.region} onChange={(v) => set('region', v)} options={countries.map((c) => [c.iso_3166_1, c.english_name])}/> : <div/>}</div><span className="field-label provider-label">Available on</span><div className="provider-grid">{providers.map((provider) => <button key={provider.provider_id} type="button" className={`provider-option ${f.providers.includes(provider.provider_id) ? 'active' : ''}`} onClick={() => toggleArray('providers', provider.provider_id)} title={provider.provider_name}>{provider.logo_path ? <img src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`} alt=""/> : <span>{provider.provider_name.slice(0,2)}</span>}<small>{provider.provider_name}</small></button>)}</div><span className="field-label provider-label">Availability type</span><div className="checkbox-row">{[['flatrate','Subscription'],['free','Free'],['ads','With ads'],['rent','Rent'],['buy','Buy']].map(([v,l]) => <label key={v}><input type="checkbox" checked={f.monetization.includes(v)} onChange={() => toggleArray('monetization', v)}/>{l}</label>)}</div><p className="micro-note">Streaming availability data powered by JustWatch.</p></Section>
    <Section title="Certification & content">{isMovie && <><div className="filter-two-col"><SelectField label="Certification country" value={f.certification_country} onChange={(v) => { set('certification_country', v); set('certification', ''); }} options={countries.map((c) => [c.iso_3166_1, c.english_name])}/><SelectField label="Certification" value={f.certification} onChange={(v) => set('certification', v)} options={certificationOptions}/></div><div className="filter-two-col"><SelectField label="Certification at least" value={f.certification_gte} onChange={(v) => set('certification_gte', v)} options={certificationOptions}/><SelectField label="Certification at most" value={f.certification_lte} onChange={(v) => set('certification_lte', v)} options={certificationOptions}/></div></>}<label className="check-line"><input type="checkbox" checked={f.include_adult === 'true'} onChange={(e) => set('include_adult', e.target.checked ? 'true' : 'false')}/> Include adult results</label>{isMovie && <label className="check-line"><input type="checkbox" checked={f.include_video === 'true'} onChange={(e) => set('include_video', e.target.checked ? 'true' : 'false')}/> Include video entries</label>}</Section>
    <Section title="Advanced filters" defaultOpen={false}><p className="advanced-intro">TMDB IDs and advanced discover parameters. Separate multiple IDs with commas for AND or use | for OR where supported.</p><div className="filter-stack"><TextField label="Include keywords (IDs)" value={f.with_keywords} onChange={(v) => set('with_keywords', v)} placeholder="e.g. 210024, 9715"/><TextField label="Exclude keywords (IDs)" value={f.without_keywords} onChange={(v) => set('without_keywords', v)} placeholder="Keyword IDs"/>{isMovie && <><TextField label="People (person IDs)" value={f.with_people} onChange={(v) => set('with_people', v)} placeholder="Person IDs"/><TextField label="Cast IDs" value={f.with_cast} onChange={(v) => set('with_cast', v)} placeholder="Person IDs"/><TextField label="Crew IDs" value={f.with_crew} onChange={(v) => set('with_crew', v)} placeholder="Person IDs"/></>}<TextField label="Include company IDs" value={f.with_companies} onChange={(v) => set('with_companies', v)} placeholder="Company IDs"/><TextField label="Exclude company IDs" value={f.without_companies} onChange={(v) => set('without_companies', v)} placeholder="Company IDs"/><TextField label="Origin country" value={f.with_origin_country} onChange={(v) => set('with_origin_country', v)} placeholder="e.g. US or JP"/><TextField label="Exclude streaming provider IDs" value={f.without_watch_providers} onChange={(v) => set('without_watch_providers', v)} placeholder="Provider IDs"/>
    {isMovie ? <><div className="filter-two-col"><label className="filter-field"><span className="field-label">Release date from (any release)</span><input type="date" value={f.release_date_gte} onChange={(e) => set('release_date_gte', e.target.value)}/></label><label className="filter-field"><span className="field-label">Release date to (any release)</span><input type="date" value={f.release_date_lte} onChange={(e) => set('release_date_lte', e.target.value)}/></label></div><TextField label="Primary release year" value={f.primary_release_year} onChange={(v) => set('primary_release_year', v)} placeholder="e.g. 2023"/><SelectField label="Release type" value={f.with_release_type} onChange={(v) => set('with_release_type', v)} options={[[1,'Premiere'],[2,'Theatrical (limited)'],[3,'Theatrical'],[4,'Digital'],[5,'Physical'],[6,'TV']]}/></> : <><div className="filter-two-col"><label className="filter-field"><span className="field-label">Episode air date from</span><input type="date" value={f.air_date_gte} onChange={(e) => set('air_date_gte', e.target.value)}/></label><label className="filter-field"><span className="field-label">Episode air date to</span><input type="date" value={f.air_date_lte} onChange={(e) => set('air_date_lte', e.target.value)}/></label></div><TextField label="Network IDs" value={f.with_networks} onChange={(v) => set('with_networks', v)} placeholder="Network IDs"/><div className="filter-two-col"><SelectField label="TV status" value={f.with_status} onChange={(v) => set('with_status', v)} options={[[0,'Returning series'],[1,'Planned'],[2,'In production'],[3,'Ended'],[4,'Cancelled'],[5,'Pilot']]}/><SelectField label="TV type" value={f.with_type} onChange={(v) => set('with_type', v)} options={[[0,'Documentary'],[1,'News'],[2,'Miniseries'],[3,'Reality'],[4,'Scripted'],[5,'Talk show'],[6,'Video']]}/></div><TextField label="Timezone" value={f.timezone} onChange={(v) => set('timezone', v)} placeholder="e.g. America/New_York"/><label className="check-line"><input type="checkbox" checked={f.include_null_first_air_dates === 'true'} onChange={(e) => set('include_null_first_air_dates', e.target.checked ? 'true' : 'false')}/> Include shows without first air dates</label><label className="check-line"><input type="checkbox" checked={f.screened_theatrically === 'true'} onChange={(e) => set('screened_theatrically', e.target.checked ? 'true' : 'false')}/> Screened theatrically</label></>}
    </div></Section>
    <div className="filter-disclaimer"><Sparkles size={14}/> Filters are applied directly by TMDB. Some combinations may return no matches.</div>
    </div><div className="drawer-foot"><button className="reset-button" onClick={reset}><RotateCcw size={15}/> Reset all</button><button className="primary-button" onClick={apply}>Show results <SlidersHorizontal size={16}/></button></div></aside></div>;
}
