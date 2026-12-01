import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';

function Conversation({ id }) {
    const [revision, reload] = useState(0);
    const [message, setMessage] = useState('');
    const { data, error } = useLoad('/messaging/' + id, revision);
    const action = useAction();
    async function send() {
        await api('/messaging/' + id, { method: 'POST', body: { message } });
        setMessage('');
        reload(revision + 1);
    }
    if (!data) return <p>{error || 'Loading conversation…'}</p>;
    return (
        <section className="panel stack">
            <div className="section-top">
                <h2>{data.title}</h2>
                <button onClick={() => reload(revision + 1)}>Refresh</button>
            </div>
            <p>
                {data.tenant} and {data.landlord}
            </p>
            {data.messages.map((item) => (
                <p key={item.id}>
                    <strong>{item.name}</strong> · {item.body}
                </p>
            ))}
            <form
                className="stack"
                onSubmit={(e) => {
                    e.preventDefault();
                    action.act(send);
                }}
            >
                <label>
                    Message
                    <textarea
                        required
                        maxLength={1500}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                    />
                </label>
                <div>
                    <button className="primary" disabled={action.busy}>
                        Send message
                    </button>
                </div>
            </form>
            {action.error && <p role="alert">{action.error}</p>}
        </section>
    );
}
export default function Inbox() {
    const { id } = useParams();
    const { data, error } = useLoad('/messaging');
    return (
        <main className="shell results">
            <h1>Inbox</h1>
            <div className="panel stack">
                {error && <p role="alert">{error}</p>}
                {data?.length === 0 && <p>Your room enquiries will appear here.</p>}
                {data?.map((item) => (
                    <Link key={item.id} to={'/inbox/' + item.id}>
                        {item.title} · {item.tenant} and {item.landlord}
                    </Link>
                ))}
            </div>
            {id && <Conversation key={id} id={id} />}
        </main>
    );
}
