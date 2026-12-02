import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, GraduationCap, Footprints } from 'lucide-react';
import { useLoad } from '../../shared/useLoad.js';

import SafeBook from '../bookings/SafeBook.jsx';
import RequestViewing from '../viewings/RequestViewing.jsx';
import Enquire from '../messaging/Enquire.jsx';
import SaveRoom from '../shortlists/SaveRoom.jsx';
import { currentUser } from '../accounts/session.js';

export default function RoomDetails() {
    const { id } = useParams();
    const { data: room, error } = useLoad('/listings/' + id);
    if (!room)
        return (
            <main className="shell panel">
                {error || 'Loading room…'} <Link to="/">Explore rooms</Link>
            </main>
        );
    return (
        <main className="shell detail">
            <Link className="back" to="/">
                <ArrowLeft size={16} /> Explore rooms
            </Link>
            <div className="detail-grid">
                <img className="detail-image" src={room.image} alt={room.title} />
                <section className="panel stack">
                    <p className="muted">
                        {room.area} · {room.room_type}
                    </p>
                    <h1>{room.title}</h1>
                    <p className="price">
                        RM {room.rent}
                        <span> / month</span>
                    </p>
                    <p className="actions">
                        <GraduationCap size={18} />
                        {room.campus}
                    </p>
                    <p className="actions">
                        <Footprints size={18} />
                        {room.transit}
                    </p>
                    <p>
                        FlareVerified · {room.checked_at ? 'Documents checked' : 'Pending'} ·{' '}
                        {room.landlord} (simulation)
                    </p>
                    {!currentUser() && (
                        <Link className="button primary" to="/account">
                            Sign in to enquire or book
                        </Link>
                    )}
                    <h3>House rules</h3>
                    <p>{room.rules}</p>
                    {currentUser()?.role === 'tenant' && (
                        <div className="actions">
                            <Enquire id={room.id} />
                            <SaveRoom id={room.id} />
                        </div>
                    )}
                </section>
            </div>
            {currentUser()?.role === 'tenant' && (
                <>
                    <RequestViewing id={room.id} />
                    <SafeBook id={room.id} />
                </>
            )}
        </main>
    );
}
