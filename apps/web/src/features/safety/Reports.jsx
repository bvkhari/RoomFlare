import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';

export default function Reports() {
    const [revision, reload] = useState(0);
    const { data, error } = useLoad('/safety/reports', revision);
    const action = useAction();
    async function decide(id, decision) {
        await api('/safety/reports/' + id + '/' + decision, { method: 'POST' });
        reload(revision + 1);
    }
    return (
        <main className="shell results">
            <h1>Reports</h1>
            <section className="panel stack">
                <p>
                    Students report posts that look wrong or unsafe. Hide a post to take it off
                    RoomFlare, or dismiss the report if the post is fine. Moderators do not read
                    private chats.
                </p>
                {(error || action.error) && <p role="alert">{error || action.error}</p>}
                {data?.length === 0 && <p>No open reports.</p>}
                {data?.map((item) => (
                    <div key={item.id} className="section-top">
                        <span>
                            {item.hidden ? (
                                item.title
                            ) : (
                                <Link to={'/listing/' + item.listing_id}>{item.title}</Link>
                            )}{' '}
                            by {item.poster} · “{item.reason}” · reported by {item.reporter}
                        </span>
                        <span className="actions">
                            <button
                                disabled={action.busy}
                                onClick={() => action.act(() => decide(item.id, 'hide'))}
                            >
                                Hide post
                            </button>
                            <button
                                disabled={action.busy}
                                onClick={() => action.act(() => decide(item.id, 'dismiss'))}
                            >
                                Dismiss
                            </button>
                        </span>
                    </div>
                ))}
            </section>
        </main>
    );
}
