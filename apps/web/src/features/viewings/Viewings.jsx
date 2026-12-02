import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';
import { currentUser } from '../accounts/session.js';
import SafetyNote from '../../shared/SafetyNote.jsx';

export default function Viewings() {
    const [revision, reload] = useState(0);
    const { data, error } = useLoad('/viewings', revision);
    const action = useAction();
    async function confirm(id) {
        await api('/viewings/' + id + '/confirm', { method: 'POST' });
        reload(revision + 1);
    }
    return (
        <main className="shell results">
            <h1>Viewings</h1>
            <SafetyNote />
            {(error || action.error) && <p role="alert">{error || action.error}</p>}
            {data?.length === 0 && <p className="panel">No viewing requests yet.</p>}
            {data?.map((item) => (
                <section className="panel stack" key={item.id}>
                    <h2>
                        <Link to={'/listing/' + item.listing_id}>{item.title}</Link>
                    </h2>
                    <p>
                        {item.seeker} visits {item.poster} ·{' '}
                        {new Date(item.scheduled_at).toLocaleString()} · {item.status}
                    </p>
                    {currentUser()?.id === item.owner_id && item.status === 'requested' && (
                        <div>
                            <button
                                onClick={() => action.act(() => confirm(item.id))}
                                disabled={action.busy}
                            >
                                Confirm viewing
                            </button>
                        </div>
                    )}
                </section>
            ))}
        </main>
    );
}
