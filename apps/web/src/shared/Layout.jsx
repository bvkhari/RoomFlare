import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Compass, House } from 'lucide-react';

import { currentUser } from '../features/accounts/session.js';

export default function Layout() {
    return <><header className="topbar"><div className="shell nav">
        <Link className="brand" to="/"><span className="brand-icon"><House size={21} strokeWidth={2.5}/></span>Room<span>Flare</span></Link>
        <nav aria-label="Main navigation"><Link to="/"><Compass size={17}/> Explore</Link>{currentUser()?.role === 'landlord' && <Link to="/manage">My listings</Link>}{currentUser()?.role === 'tenant' && <Link to="/saved">Saved rooms</Link>}{['tenant','landlord'].includes(currentUser()?.role) && <><Link to="/inbox">Inbox</Link><Link to="/viewings">Viewings</Link></>}{currentUser()?.role === 'reviewer' && <Link to="/review">Review desk</Link>}<Link className="button" to="/account">{currentUser()?.name || "Demo sign in"}</Link></nav>
    </div></header><Outlet/><footer className="shell">RoomFlare · Klang Valley, Malaysia</footer></>;
}
