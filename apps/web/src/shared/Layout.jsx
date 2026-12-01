import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Compass, House } from 'lucide-react';

export default function Layout() {
    return <><header className="topbar"><div className="shell nav">
        <Link className="brand" to="/"><span className="brand-icon"><House size={21} strokeWidth={2.5}/></span>Room<span>Flare</span></Link>
        <nav aria-label="Main navigation"><Link to="/"><Compass size={17}/> Explore</Link></nav>
    </div></header><Outlet/><footer className="shell">RoomFlare · Klang Valley, Malaysia</footer></>;
}
