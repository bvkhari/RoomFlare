import React, { useState } from 'react';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';

const empty = {
    title: '',
    area: '',
    campus: '',
    transit: '',
    room_type: 'Private room',
    rules: '',
    rent: '',
    published: true,
};
const labels = {
    title: 'Room title',
    area: 'Area',
    campus: 'Nearest UNIMAS campus',
    transit: 'Getting there (e.g. 5 min walk)',
    rent: 'Monthly rent (RM)',
    rules: 'House rules',
};
export default function Manage() {
    const [room, setRoom] = useState({ ...empty });
    const [revision, reload] = useState(0);
    const [notice, setNotice] = useState('');
    const { data, error } = useLoad('/listings/manage', revision);
    const action = useAction();
    async function save() {
        await api('/listings/manage' + (room.id ? '/' + room.id : ''), {
            method: room.id ? 'PUT' : 'POST',
            body: room,
        });
        setRoom({ ...empty });
        setNotice('Listing saved.');
        reload(revision + 1);
    }
    return (
        <main className="shell">
            <div className="panel stack">
                <h1>My listings</h1>
                {error && <p role="alert">{error}</p>}
                {data?.map((item) => (
                    <div className="section-top" key={item.id}>
                        <span>
                            {item.title} · {item.published ? 'Published' : 'Unpublished'}
                        </span>
                        <button
                            onClick={() => {
                                setRoom(item);
                                setNotice('');
                            }}
                        >
                            Edit
                        </button>
                    </div>
                ))}
            </div>
            <form
                className="panel stack"
                onSubmit={(e) => {
                    e.preventDefault();
                    action.act(save);
                }}
            >
                <h2>{room.id ? 'Edit listing' : 'New listing'}</h2>
                {Object.entries(labels).map(([key, label]) => (
                    <label key={key}>
                        {label}
                        <input
                            required
                            maxLength={500}
                            type={key === 'rent' ? 'number' : 'text'}
                            min="1"
                            max={key === 'rent' ? 100000 : undefined}
                            value={room[key]}
                            onChange={(e) => setRoom({ ...room, [key]: e.target.value })}
                        />
                    </label>
                ))}
                <label>
                    Room type
                    <select
                        value={room.room_type}
                        onChange={(e) => setRoom({ ...room, room_type: e.target.value })}
                    >
                        {['Private room', 'Studio', 'Shared room'].map((type) => (
                            <option key={type}>{type}</option>
                        ))}
                    </select>
                </label>
                <label>
                    Visibility
                    <select
                        value={room.published ? 'public' : 'hidden'}
                        onChange={(e) =>
                            setRoom({ ...room, published: e.target.value === 'public' })
                        }
                    >
                        <option value="public">Published</option>
                        <option value="hidden">Unpublished</option>
                    </select>
                </label>
                <div className="actions">
                    <button className="primary" disabled={action.busy}>
                        Save listing
                    </button>
                    <button type="button" onClick={() => setRoom({ ...empty })}>
                        Clear form
                    </button>
                </div>
                {action.error && <p role="alert">{action.error}</p>}
                <p role="status">{notice}</p>
            </form>
        </main>
    );
}
