import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Compass, House, Flame } from 'lucide-react';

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
                        {user?.role === 'student' && (
                            <>
                                <Link to="/flare">
                                    <Flame size={17} /> My Room Flare
                                </Link>
                                <Link to="/manage">My posts</Link>
                                <Link to="/matches">Matches</Link>
                                <Link to="/viewings">Viewings</Link>
                                <Link to="/saved">Saved</Link>
                            </>
                        )}
                        {user?.role === 'moderator' && <Link to="/reports">Reports</Link>}
                        <Link className="button" to="/account">
                            {user?.name || 'Demo sign in'}
                        </Link>
                    </nav>
                </div>
            </header>
            <Outlet />
            <footer className="shell">
                RoomFlare · Desa Ilmu, Kota Samarahan, Sarawak · A class demo with made-up students
                and rooms. RoomFlare never holds deposits.
            </footer>
        </>
    );
}
