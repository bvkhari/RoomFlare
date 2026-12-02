import React, { useState } from 'react';
import { Flag } from 'lucide-react';
import { api } from '../../shared/api.js';
import { useAction } from '../../shared/useAction.js';

const reasons = [
    'Photos do not match the room',
    'Wrong price or details',
    'Looks unsafe or like a scam',
    'Rude or unfair to some students',
];
export default function ReportPost({ id }) {
    const [reason, setReason] = useState(reasons[0]);
    const [sent, setSent] = useState(false);
    const action = useAction();
    async function report() {
        await api('/safety/reports', { method: 'POST', body: { listingId: id, reason } });
        setSent(true);
    }
    return (
        <details className="panel">
            <summary className="actions">
                <Flag size={16} /> Report this post
            </summary>
            {sent ? (
                <p role="status">Thanks. A moderator will look at this post.</p>
            ) : (
                <form
                    className="stack"
                    onSubmit={(e) => {
                        e.preventDefault();
                        action.act(report);
                    }}
                >
                    <label>
                        What is wrong?
                        <select value={reason} onChange={(e) => setReason(e.target.value)}>
                            {reasons.map((item) => (
                                <option key={item}>{item}</option>
                            ))}
                        </select>
                    </label>
                    <div>
                        <button disabled={action.busy}>Send report</button>
                    </div>
                    {action.error && <p role="alert">{action.error}</p>}
                </form>
            )}
        </details>
    );
}
