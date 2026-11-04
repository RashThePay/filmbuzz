import React, { useState } from 'react';
import { KeyRound, X, ExternalLink, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { clearCredentials, saveCredentials } from '../lib/api';
import { useApp } from '../AppContext';

export default function ConnectModal() {
  const { connectOpen, setConnectOpen, setConnected, connected } = useApp();
  const [token, setToken] = useState(localStorage.getItem('filmbuzz_tmdb_token') || import.meta.env.VITE_TMDB_ACCESS_TOKEN || '');
  const [key, setKey] = useState(localStorage.getItem('filmbuzz_tmdb_key') || import.meta.env.VITE_TMDB_API_KEY || '');
  const [showKey, setShowKey] = useState(false);
  if (!connectOpen) return null;
  const save = (e) => { e.preventDefault(); saveCredentials({ token, key }); setConnected(Boolean(token.trim() || key.trim())); setConnectOpen(false); };
  const disconnect = () => { clearCredentials(); setToken(''); setKey(''); setConnected(false); setConnectOpen(false); };
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setConnectOpen(false)}><div className="connect-modal"><button className="modal-close" onClick={() => setConnectOpen(false)}><X size={18}/></button><div className="modal-icon"><KeyRound size={22}/></div><p className="eyebrow">ONE-TIME SETUP</p><h2>Connect your TMDB account</h2><p className="modal-copy">Filmbuzz uses The Movie Database to bring you live movie and TV data. Add your API credentials to get started.</p><form onSubmit={save}><label className="field-label">API Read Access Token <span className="field-optional">recommended</span></label><div className="secret-field"><input type={showKey ? 'text' : 'password'} value={token} onChange={(e) => setToken(e.target.value)} placeholder="eyJhbGciOiJIUzI1NiJ9..." autoComplete="off"/><button type="button" onClick={() => setShowKey(!showKey)}>{showKey ? 'Hide' : 'Show'}</button></div><div className="or-divider"><span>or use your v3 API key</span></div><label className="field-label">API Key (v3)</label><input className="text-input" type={showKey ? 'text' : 'password'} value={key} onChange={(e) => setKey(e.target.value)} placeholder="Your TMDB API key" autoComplete="off"/><button className="primary-button modal-submit" type="submit">Save credentials <CheckCircle2 size={16}/></button></form><div className="modal-help"><ShieldCheck size={15}/><span>Stored only in this browser. For public deployments, proxy API calls through your own backend.</span></div><a className="external-help" href="https://www.themoviedb.org/settings/api" target="_blank" rel="noreferrer">Get your API credentials <ExternalLink size={13}/></a>{connected && <button className="disconnect-button" onClick={disconnect}>Disconnect current credentials</button>}</div></div>;
}
