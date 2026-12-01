import React, { useState } from 'react';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';

import Disputes from '../bookings/Disputes.jsx';
import ReviewViewings from '../viewings/ReviewViewings.jsx';

export default function Review() {
    const [revision, reload] = useState(0);
    const { data, error } = useLoad('/verification', revision);
    const action = useAction();
    async function check(id) {
        await api('/verification/' + id, { method: 'POST' });
        reload(revision + 1);
    }
    return (
        <main className="shell results">
            <h1>Review desk</h1>
            <section className="panel stack">
                <h2>FlareVerified</h2>
                <p>Simulation · Fictional identity and authority-to-rent records.</p>
                {(error || action.error) && <p role="alert">{error || action.error}</p>}
                {data?.map((owner) => (
                    <div key={owner.id} className="section-top">
                        <span>
                            {owner.name} · {owner.checked_at ? 'Documents checked' : 'Pending'}
                        </span>
                        {!owner.checked_at && (
                            <button
                                disabled={action.busy}
                                onClick={() => action.act(() => check(owner.id))}
                            >
                                Mark documents checked
                            </button>
                        )}
                    </div>
                ))}
            </section>
            <ReviewViewings />
            <Disputes />
        </main>
    );
}
