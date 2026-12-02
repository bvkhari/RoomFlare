import React from 'react';
import { MapPin, Footprints, ArrowUpRight, Users, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { kindLabels, genderLabels, interestLabel } from '../../shared/labels.js';

export default function RoomCard({ room }) {
    const status = interestLabel(room);
    return (
        <article className={'room-card' + (room.boosted ? ' boosted' : '')}>
            <Link className="room-photo" to={'/listing/' + room.id}>
                <img src={room.image} alt={room.title} loading="lazy" />
                <span className="photo-label">{kindLabels[room.kind] || room.room_type}</span>
                {room.boosted && (
                    <span className="boost-label">
                        <Zap size={12} /> Boosted
                    </span>
                )}
            </Link>
            <div className="room-copy">
                <small>
                    <MapPin size={14} />
                    Near {room.campus}
                </small>
                <Link className="room-title" to={'/listing/' + room.id}>
                    {room.title}
                    <ArrowUpRight size={17} />
                </Link>
                <p>
                    <Footprints size={14} />
                    {room.transit} · {room.room_type}
                </p>
                <p>
                    <Users size={14} />
                    {genderLabels[room.gender]}
                </p>
                <div className="price">
                    RM {room.rent}
                    <span> / month</span>
                    {status && <span className="chip">{status}</span>}
                </div>
            </div>
        </article>
    );
}
