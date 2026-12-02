import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';
import { currentUser } from '../accounts/session.js';
import SafetyNote from '../../shared/SafetyNote.jsx';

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
    async function block() {
        await api('/safety/blocks/' + data.other_id, {
            method: data.blocked_by_me ? 'DELETE' : 'PUT',
        });
        reload(revision + 1);
    }
    if (!data) return <p>{error || 'Loading chat…'}</p>;
    const me = currentUser();
    const other = me.id === data.tenant_id ? data.poster : data.seeker;
    return (
        <section className="panel stack">
            <div className="section-top">
                <h2>
                    <Link to={'/listing/' + data.listing_id}>{data.title}</Link>
                </h2>
                <span className="actions">
                    <button onClick={() => reload(revision + 1)}>Refresh</button>
                    <button disabled={action.busy} onClick={() => action.act(block)}>
                        {data.blocked_by_me ? 'Unblock ' + other : 'Block ' + other}
                    </button>
                </span>
            </div>
            <p className="muted">
                {data.seeker} and {data.poster} matched and agreed to talk.
            </p>
            {data.messages.length === 0 && <p className="muted">Say hello and ask about the room.</p>}
            {data.messages.map((item) => (
                <p key={item.id}>
                    <strong>{item.name}</strong> · {item.body}
                </p>
            ))}
            {data.blocked ? (
                <p role="status">This chat is closed because one of you blocked the other.</p>
            ) : (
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
            )}
            {action.error && <p role="alert">{action.error}</p>}
            <SafetyNote />
        </section>
    );
}

export default function Matches() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [revision, reload] = useState(0);
    const { data, error } = useLoad('/matches', revision);
    const action = useAction();
    const me = currentUser();
    if (me?.role !== 'student')
        return (
            <main className="shell panel">
                <Link to="/account">Sign in as a student</Link> to see your matches.
            </main>
        );
    async function answer(item, choice) {
        const result = await api('/matches/' + item.id + '/' + choice, { method: 'POST' });
        reload(revision + 1);
        if (result.conversation_id) navigate('/matches/' + result.conversation_id);
    }
    const other = (item) => (item.student_id === me.id ? item.poster : item.seeker);
    const toMe = data?.filter((item) => item.status === 'waiting' && item.started_by !== me.id);
    const fromMe = data?.filter((item) => item.status === 'waiting' && item.started_by === me.id);
    const matched = data?.filter((item) => item.status === 'matched');
    return (
        <main className="shell results">
            <h1>Matches</h1>
            <p className="muted">
                A match means you both agreed to talk. It is not a booking, and nobody pays through
                RoomFlare.
            </p>
            {(error || action.error) && <p role="alert">{error || action.error}</p>}
            <section className="panel stack">
                <h2>Waiting for you</h2>
                {toMe?.length === 0 && <p className="muted">Nobody is waiting for your answer.</p>}
                {toMe?.map((item) => (
                    <div className="section-top" key={item.id}>
                        <span>
                            <strong>{other(item)}</strong>{' '}
                            {item.student_id === me.id
                                ? 'invited you to talk about'
                                : 'is interested in'}{' '}
                            <Link to={'/listing/' + item.listing_id}>{item.title}</Link>
                        </span>
                        <span className="actions">
                            <button
                                className="primary"
                                disabled={action.busy}
                                onClick={() => action.act(() => answer(item, 'accept'))}
                            >
                                Accept and chat
                            </button>
                            <button
                                disabled={action.busy}
                                onClick={() => action.act(() => answer(item, 'decline'))}
                            >
                                No thanks
                            </button>
                        </span>
                    </div>
                ))}
                {fromMe?.length > 0 && <h3>Waiting for them</h3>}
                {fromMe?.map((item) => (
                    <p key={item.id}>
                        {item.title} · waiting for {other(item)}
                    </p>
                ))}
            </section>
            <section className="panel stack">
                <h2>Chats</h2>
                {matched?.length === 0 && (
                    <p className="muted">When you and another student both agree, a chat opens here.</p>
                )}
                {matched?.map((item) => (
                    <Link key={item.id} to={'/matches/' + item.conversation_id}>
                        {item.title} · with {other(item)}
                    </Link>
                ))}
            </section>
            {id && <Conversation key={id} id={id} />}
        </main>
    );
}
