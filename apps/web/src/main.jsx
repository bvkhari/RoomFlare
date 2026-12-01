import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Explore from './features/listings/Explore.jsx';

function App() {
    return <BrowserRouter><Routes><Route path="/" element={<Explore />} /></Routes></BrowserRouter>;
}
createRoot(document.getElementById('root')).render(<App />);
