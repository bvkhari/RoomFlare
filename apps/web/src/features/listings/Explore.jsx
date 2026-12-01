import React, { useState, useEffect } from 'react';
import { api } from '../../shared/api.js';

export default function Explore() {
    const [rooms, setRooms] = useState([]);
    const [error, setError] = useState('');
    useEffect(() => { api('/listings').then(setRooms).catch(e => setError(e.message)); }, []);
    return <main><h1>RoomFlare</h1><p role="alert">{error}</p>{rooms.map(room => <p key={room.id}>{room.title}</p>)}</main>;
}
