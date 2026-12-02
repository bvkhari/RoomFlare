import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Compass, House } from 'lucide-react';

import { currentUser } from '../features/accounts/session.js';

export default function Layout() {
    const user = currentUser();
    return (
        <>
            <header className="topbar">
                <div className="shell nav">
                    <Link className="brand" to="/">
                        <span className="brand-icon">
                            <House size={21} strokeWidth={2.5} />
                        </span>
                        Room<span>Flare</span>
                    </Link>
                    <nav aria-label="Main navigation">
                        <Link to="/">
                            <Compass size={17} /> Explore
                        </Link>
                        {user?.role === 'landlord' && <Link to="/manage">My listings</Link>}
                        {user?.role === 'tenant' && <Link to="/saved">Saved rooms</Link>}
                        {['tenant', 'landlord'].includes(user?.role) && (
                            <>
                                <Link to="/inbox">Inbox</Link>
                                <Link to="/viewings">Viewings</Link>
                            </>
                        )}
                        {user?.role === 'reviewer' && <Link to="/review">Review desk</Link>}
                        <Link className="button" to="/account">
                            {user?.name || 'Demo sign in'}
                        </Link>
                    </nav>
                </div>
            </header>
            <Outlet />
            <footer className="shell">RoomFlare · Desa Ilmu, Kota Samarahan, Sarawak</footer>
        </>
    );
}
