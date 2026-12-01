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

import Inbox from './features/messaging/Inbox.jsx';

import Viewings from './features/viewings/Viewings.jsx';

import Review from './features/verification/Review.jsx';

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
                    <Route path="/manage" element={<Manage />} />
                    <Route path="/saved" element={<Saved />} />
                    <Route path="/inbox/:id?" element={<Inbox />} />
                    <Route path="/viewings" element={<Viewings />} />
                    <Route path="/review" element={<Review />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}
createRoot(document.getElementById('root')).render(<App />);
