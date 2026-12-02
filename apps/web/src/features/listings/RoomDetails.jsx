import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, GraduationCap, Footprints, CalendarDays, Users, BadgeCheck } from 'lucide-react';
import { useLoad } from '../../shared/useLoad.js';
import { kindLabels, genderLabels, showDate } from '../../shared/labels.js';
import SafetyNote from '../../shared/SafetyNote.jsx';
import RequestViewing from '../viewings/RequestViewing.jsx';
import Interested from '../matches/Interested.jsx';
import SaveRoom from '../shortlists/SaveRoom.jsx';
import ReportPost from '../safety/ReportPost.jsx';
import { currentUser } from '../accounts/session.js';

export default function RoomDetails() {
    const { id } = useParams();
    const [revision, reload] = useState(0);
    const { data: room, error } = useLoad('/listings/' + id);
    const user = currentUser();
    if (!room)
        return (
            <main className="shell panel">
                {error || 'Loading post…'} <Link to="/">Explore posts</Link>
            </main>
        );
    const mine = user && room.owner_id === user.id;
    const student = user?.role === 'student' && !mine;
    return (
        <main className="shell detail">
            <Link className="back" to="/">
                <ArrowLeft size={16} /> Explore posts
            </Link>
            <div className="detail-grid">
                <img className="detail-image" src={room.image} alt={room.title} />
                <section className="panel stack">
                    <p className="muted">
                        {kindLabels[room.kind]} · {room.room_type}
                        {room.boosted && ' · Boosted'}
                    </p>
                    <h1>{room.title}</h1>
                    <p className="price">
                        RM {room.rent}
                        <span> / month</span>
                    </p>
                    <p className="actions">
                        <GraduationCap size={18} />
                        {room.area}, near {room.campus}
                    </p>
                    <p className="actions">
                        <Footprints size={18} />
                        {room.transit}
                    </p>
                    <p className="actions">
                        <CalendarDays size={18} />
                        Free from {showDate(room.available_from)}
                    </p>
                    <p className="actions">
                        <Users size={18} />
                        {genderLabels[room.gender]}
                    </p>
                    <p className="actions">
                        Posted by {room.poster}
                        {room.email_confirmed && (
                            <span className="chip">
                                <BadgeCheck size={14} /> University email confirmed
                            </span>
                        )}
                    </p>
                    <p className="muted">
                        The exact address is shared only after you match and agree to talk.
                    </p>
                    {!user && (
                        <Link className="button primary" to="/account">
                            Sign in to say you are interested
                        </Link>
                    )}
                    {student && (
                        <div className="actions">
                            <Interested id={room.id} onChange={() => reload(revision + 1)} />
                            <SaveRoom id={room.id} />
                        </div>
                    )}
                    {mine && (
                        <Link className="button" to="/manage">
                            This is your post. Manage it.
                        </Link>
                    )}
                </section>
            </div>
            <section className="panel stack">
                <h3>Facilities</h3>
                <p>{room.facilities}</p>
                <h3>Living arrangements</h3>
                <div className="actions">
                    {room.lifestyle.length
                        ? room.lifestyle.map((item) => (
                              <span className="chip" key={item}>
                                  {item}
                              </span>
                          ))
                        : 'None listed'}
                </div>
                <h3>House rules</h3>
                <p>{room.rules}</p>
                <SafetyNote />
            </section>
            {student && (
                <>
                    <RequestViewing id={room.id} key={revision} />
                    <ReportPost id={room.id} />
                </>
            )}
        </main>
    );
}
