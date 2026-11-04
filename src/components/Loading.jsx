import React from 'react';
export function Loading({ label = 'Finding something good...' }) { return <div className="loading-state"><span className="loader-orbit"><i/><i/><i/></span><p>{label}</p></div>; }
export function ErrorState({ error, onRetry }) { return <div className="error-state"><div className="error-mark">!</div><h3>Well, that was unexpected.</h3><p>{error || 'Something went wrong while loading this page.'}</p>{onRetry && <button className="secondary-button" onClick={onRetry}>Try again</button>}</div>; }
