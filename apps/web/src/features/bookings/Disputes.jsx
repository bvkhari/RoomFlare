import React, { useState } from 'react';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';

export default function Disputes() {
    const [revision, reload] = useState(0);
    const { data, error } = useLoad('/bookings/disputes', revision);
    const action = useAction();
    async function refund(id) {
        await api('/bookings/' + id + '/refund', { method: 'POST' });
        reload(revision + 1);
    }
    return (
        <section className="panel stack">
            <h2>SafeBook disputes</h2>
            <p>Simulation · Review reported room mismatches.</p>
            {(error || action.error) && <p role="alert">{error || action.error}</p>}
            {data?.length === 0 && <p>No open disputes.</p>}
            {data?.map((item) => (
                <div key={item.id} className="section-top">
                    <span>
                        {item.title} · {item.name}
                    </span>
                    <button
                        disabled={action.busy}
                        onClick={() => action.act(() => refund(item.id))}
                    >
                        Uphold report and refund RM500
                    </button>
                </div>
            ))}
        </section>
    );
}
