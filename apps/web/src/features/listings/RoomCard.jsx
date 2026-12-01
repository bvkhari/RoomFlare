import React from 'react';
import { MapPin, TrainFront, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function RoomCard({ room }) {
    return (
        <article className="room-card">
            <Link className="room-photo" to={'/listing/' + room.id}>
                <img src={room.image} alt={room.title} loading="lazy" />
                <span className="photo-label">{room.room_type}</span>
            </Link>
            <div className="room-copy">
                <small>
                    <MapPin size={14} />
                    {room.area}
                </small>
                <Link className="room-title" to={'/listing/' + room.id}>
                    {room.title}
                    <ArrowUpRight size={17} />
                </Link>
                <p>
                    <TrainFront size={14} />
                    {room.transit}
                </p>
                <div className="price">
                    RM {room.rent}
                    <span> / month</span>
                </div>
            </div>
        </article>
    );
}
