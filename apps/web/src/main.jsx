import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Explore from './features/listings/Explore.jsx';
import Layout from './shared/Layout.jsx';
import './style.css';
import RoomDetails from './features/listings/RoomDetails.jsx';
import Account from './features/accounts/Account.jsx';
import Manage from './features/listings/Manage.jsx';
import Saved from './features/shortlists/Saved.jsx';
import Matches from './features/matches/Matches.jsx';
import Viewings from './features/viewings/Viewings.jsx';
import MyFlare from './features/flares/MyFlare.jsx';
import Reports from './features/safety/Reports.jsx';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<Layout />}>
                    <Route path="/" element={<Explore />} />
                    <Route
                        path="*"
                        element={
                            <main className="shell panel">
                                <h1>Page not found</h1>
                                <Link to="/">Explore rooms</Link>
                            </main>
                        }
                    />
                    <Route path="/listing/:id" element={<RoomDetails />} />
                    <Route path="/account" element={<Account />} />
                    <Route path="/flare" element={<MyFlare />} />
                    <Route path="/manage" element={<Manage />} />
                    <Route path="/saved" element={<Saved />} />
                    <Route path="/matches/:id?" element={<Matches />} />
                    <Route path="/viewings" element={<Viewings />} />
                    <Route path="/reports" element={<Reports />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}
createRoot(document.getElementById('root')).render(<App />);
