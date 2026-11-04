import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './AppContext';
import Header from './components/Header';
import Footer from './components/Footer';
import ConnectModal from './components/ConnectModal';
import Home from './pages/Home';
import Discover from './pages/Discover';
import Search from './pages/Search';
import Title from './pages/Title';
import Watchlist from './pages/Watchlist';
import NotFound from './pages/NotFound';

function Shell() {
  return <><Header/><Routes><Route path="/" element={<Home/>}/><Route path="/discover/:type" element={<Discover/>}/><Route path="/search" element={<Search/>}/><Route path="/title/:type/:id" element={<Title/>}/><Route path="/watchlist" element={<Watchlist/>}/><Route path="*" element={<NotFound/>}/></Routes><Footer/><ConnectModal/></>;
}
export default function App() { return <AppProvider><BrowserRouter><Shell/></BrowserRouter></AppProvider>; }
