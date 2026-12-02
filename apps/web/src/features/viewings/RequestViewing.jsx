import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../shared/api.js';
import { useAction } from '../../shared/useAction.js';

export default function RequestViewing({ id }) {
    const [time, setTime] = useState('');
    const navigate = useNavigate();
    const action = useAction();
    async function request() {
        await api('/viewings', {
            method: 'POST',
            body: { listingId: id, time: new Date(time).toISOString() },
        });
        navigate('/viewings');
    }
    return (
        <form
            className="panel stack"
            onSubmit={(e) => {
                e.preventDefault();
                action.act(request);
            }}
        >
            <h2>Arrange a viewing</h2>
            <p className="muted">You can ask for a viewing once you and the poster have matched.</p>
            <label>
                Preferred date and time (your local time)
                <input
                    type="datetime-local"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                />
            </label>
            <div>
                <button disabled={action.busy}>Request viewing</button>
            </div>
            {action.error && <p role="alert">{action.error}</p>}
        </form>
    );
}
