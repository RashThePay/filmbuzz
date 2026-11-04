import React from 'react';
import { Link } from 'react-router-dom';
import { Clapperboard, ArrowLeft } from 'lucide-react';
export default function NotFound() { return <div className="not-found"><Clapperboard size={34}/><p className="eyebrow">SCENE NOT FOUND</p><h1>Looks like this page<br/>didn't make the final cut.</h1><Link to="/" className="primary-button"><ArrowLeft size={16}/> Back to Filmbuzz</Link></div>; }
