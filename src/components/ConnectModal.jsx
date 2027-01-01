import React from 'react';
import { KeyRound, X, ShieldCheck } from 'lucide-react';
import { useApp } from '../AppContext';

export default function ConnectModal() {
  const { connectOpen, setConnectOpen } = useApp();
  if (!connectOpen) return null;

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setConnectOpen(false)}>
      <div className="connect-modal">
        <button className="modal-close" onClick={() => setConnectOpen(false)}><X size={18}/></button>
        <div className="modal-icon"><KeyRound size={22}/></div>
        <p className="eyebrow">SERVER CONFIGURATION</p>
        <h2>TMDB is connected by the server</h2>
        <p className="modal-copy">Filmbuzz proxies TMDB API requests through Vercel. API credentials are configured as server environment variables and are never sent to the browser.</p>
        <div className="modal-help"><ShieldCheck size={15}/><span>Set TMDB_ACCESS_TOKEN or TMDB_API_KEY in your Vercel project, then redeploy.</span></div>
        <button className="primary-button modal-submit" onClick={() => setConnectOpen(false)}>Close</button>
      </div>
    </div>
  );
}
