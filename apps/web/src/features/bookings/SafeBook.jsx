import React, { useState } from 'react';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';

export default function SafeBook({ id }) {
    const [revision, reload] = useState(0);
    const { data, error } = useLoad('/bookings/listing/' + id, revision);
    const action = useAction();
    async function change(path) {
        await api('/bookings/' + path, { method: 'POST' });
        reload(revision + 1);
    }
    return (
        <section className="panel stack">
            <h2>SafeBook</h2>
            <p>Simulation · RM500 fictional deposit</p>
            {(error || action.error) && <p role="alert">{error || action.error}</p>}
            {data && (
                <>
                    <p>
                        Landlord documents: {data.checked_at ? 'checked' : 'pending'} · Your
                        viewing: {data.viewing || 'not requested'}
                    </p>
                    {data.deposit ? (
                        <p role="status">
                            Deposit status: <strong>{data.deposit}</strong>
                        </p>
                    ) : (
                        <div>
                            <button
                                className="primary"
                                disabled={
                                    action.busy || !data.checked_at || data.viewing !== 'completed'
                                }
                                onClick={() => action.act(() => change('listing/' + id))}
                            >
                                Simulate RM500 deposit
                            </button>
                        </div>
                    )}
                    {data.deposit === 'held' && (
                        <div className="actions">
                            <button
                                disabled={action.busy}
                                onClick={() =>
                                    action.act(() => change(data.booking_id + '/release'))
                                }
                            >
                                Confirm move-in
                            </button>
                            <button
                                disabled={action.busy}
                                onClick={() =>
                                    action.act(() => change(data.booking_id + '/dispute'))
                                }
                            >
                                Report room mismatch
                            </button>
                        </div>
                    )}
                </>
            )}
        </section>
    );
}
