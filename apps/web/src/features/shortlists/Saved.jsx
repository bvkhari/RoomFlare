import React from 'react';
import { useLoad } from '../../shared/useLoad.js';
import RoomCard from '../listings/RoomCard.jsx';

export default function Saved() {
    const { data, error } = useLoad('/shortlists');
    return (
        <main className="shell results">
            <div className="section-top">
                <h1>Saved rooms</h1>
            </div>
            {error && <p role="alert">{error}</p>}
            {data?.length === 0 && <p>Save a room from its listing to find it here.</p>}
            <div className="grid">
                {data?.map((room) => (
                    <RoomCard key={room.id} room={room} />
                ))}
            </div>
        </main>
    );
}
