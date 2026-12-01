import React, { useState } from 'react';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';

export default function ReviewViewings() {
    const [revision, reload] = useState(0);
    const { data, error } = useLoad('/viewings/review', revision);
    const action = useAction();
    async function complete(id) {
        await api('/viewings/' + id + '/complete', { method: 'POST' });
        reload(revision + 1);
    }
    return (
        <section className="panel stack">
            <h2>Viewing Check</h2>
            <p>Simulation · Mark a confirmed visit as completed for the named tenant.</p>
            {(error || action.error) && <p role="alert">{error || action.error}</p>}
            {data?.length === 0 && <p>No confirmed viewings to check.</p>}
            {data?.map((item) => (
                <div className="section-top" key={item.id}>
                    <span>
                        {item.title} · {item.tenant} ·{' '}
                        {new Date(item.scheduled_at).toLocaleString()}
                    </span>
                    <button
                        disabled={action.busy}
                        onClick={() => action.act(() => complete(item.id))}
                    >
                        Complete mock viewing
                    </button>
                </div>
            ))}
        </section>
    );
}
