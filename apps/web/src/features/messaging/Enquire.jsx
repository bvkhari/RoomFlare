import React from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../shared/api.js';
import { useAction } from '../../shared/useAction.js';

export default function Enquire({ id }) {
    const navigate = useNavigate();
    const action = useAction();
    async function open() {
        const thread = await api('/messaging', { method: 'POST', body: { listingId: id } });
        navigate('/inbox/' + thread.id);
    }
    return (
        <div>
            <button className="primary" disabled={action.busy} onClick={() => action.act(open)}>
                Message landlord
            </button>
            {action.error && <p role="alert">{action.error}</p>}
        </div>
    );
}
