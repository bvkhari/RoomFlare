import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartHandshake } from 'lucide-react';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';
import { currentUser } from '../accounts/session.js';

// "Interested" asks the poster to talk. The chat opens once they accept.
export default function Interested({ id, onChange }) {
    const [revision, reload] = useState(0);
    const { data } = useLoad('/matches', revision);
    const navigate = useNavigate();
    const action = useAction();
    const me = currentUser();
    const interest = data?.find((item) => item.listing_id === id && item.student_id === me.id);
    async function send() {
        const result = await api('/matches', { method: 'POST', body: { listingId: id } });
        reload(revision + 1);
        onChange?.();
        if (result.conversation_id) navigate('/matches/' + result.conversation_id);
    }
    if (interest?.status === 'matched')
        return (
            <button className="primary" onClick={() => navigate('/matches/' + interest.conversation_id)}>
                Matched · Open chat
            </button>
        );
    if (interest?.status === 'declined') return <p className="muted">The poster said no thanks.</p>;
    const invited = interest?.status === 'waiting' && interest.started_by !== me.id;
    return (
        <div>
            <button
                className="primary"
                disabled={!data || action.busy || (interest && !invited)}
                onClick={() => action.act(send)}
            >
                <HeartHandshake size={17} />
                {invited
                    ? 'The poster invited you · Accept'
                    : interest
                      ? 'Interested · waiting for the poster'
                      : 'Interested'}
            </button>
            {action.error && <p role="alert">{action.error}</p>}
        </div>
    );
}
