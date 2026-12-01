import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Explore from './features/listings/Explore.jsx';
import Layout from './shared/Layout.jsx';
import './style.css';

import RoomDetails from './features/listings/RoomDetails.jsx';

function App() {
    return <BrowserRouter><Routes><Route element={<Layout/>}>
        <Route path="/" element={<Explore/>}/>
        <Route path="*" element={<main className="shell panel"><h1>Page not found</h1><Link to="/">Explore rooms</Link></main>}/>
    <Route path="/listing/:id" element={<RoomDetails />} /></Route></Routes></BrowserRouter>;
}
createRoot(document.getElementById('root')).render(<App/>);
