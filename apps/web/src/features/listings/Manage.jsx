import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Zap } from 'lucide-react';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';
import { kindLabels, genderLabels, showDate } from '../../shared/labels.js';
import { lifestyleChoices } from '../../../../api/src/features/flares/match.js';
import { currentUser } from '../accounts/session.js';

const today = () => new Date().toISOString().slice(0, 10);
const empty = () => ({
    kind: 'room',
    title: '',
    area: 'Desa Ilmu, Kota Samarahan',
    campus: 'UNIMAS East Campus',
    transit: '',
    room_type: 'Private room',
    rent: '',
    available_from: today(),
    gender: 'any',
    facilities: '',
    lifestyle: [],
    rules: '',
    published: true,
});
const labels = {
    title: 'Title',
    area: 'General area (no exact address)',
    transit: 'Getting to campus (e.g. 5 min walk)',
    rent: 'Monthly rent (RM)',
    facilities: 'Facilities (e.g. Wi-Fi, air-conditioning)',
    rules: 'House rules',
};

function Fits({ id }) {
    const [revision, reload] = useState(0);
    const { data, error } = useLoad('/listings/manage/' + id + '/fits', revision);
    const action = useAction();
    async function invite(studentId) {
        await api('/matches/invite', { method: 'POST', body: { listingId: id, studentId } });
        reload(revision + 1);
    }
    return (
        <div className="stack fits">
            {error && <p role="alert">{error}</p>}
            {data?.length === 0 && <p className="muted">No Room Flares fit this post yet.</p>}
            {data?.map((flare) => (
                <div className="section-top" key={flare.student_id}>
                    <span>
                        <strong>{flare.name}</strong> · up to RM {flare.max_rent} · moving in{' '}
                        {showDate(flare.move_in)}
                        {flare.needs.length > 0 && ' · needs ' + flare.needs.join(', ')}
                    </span>
                    {flare.interest === 'matched' ? (
                        <span className="chip">Matched</span>
                    ) : flare.interest === 'declined' ? (
                        <span className="chip">Declined</span>
                    ) : flare.interest === 'waiting' ? (
                        <span className="chip">
                            {flare.started_by_me ? 'Invited' : 'Interested · see Matches'}
                        </span>
                    ) : (
                        <button
                            disabled={action.busy}
                            onClick={() => action.act(() => invite(flare.student_id))}
                        >
                            Invite to talk
                        </button>
                    )}
                </div>
            ))}
            {action.error && <p role="alert">{action.error}</p>}
        </div>
    );
}

export default function Manage() {
    const [room, setRoom] = useState(empty);
    const [revision, reload] = useState(0);
    const [notice, setNotice] = useState('');
    const [open, setOpen] = useState(null);
    const { data, error } = useLoad('/listings/manage', revision);
    const action = useAction();
    if (currentUser()?.role !== 'student')
        return (
            <main className="shell panel">
                <Link to="/account">Sign in as a student</Link> to post a room.
            </main>
        );
    async function save() {
        await api('/listings/manage' + (room.id ? '/' + room.id : ''), {
            method: room.id ? 'PUT' : 'POST',
            body: room,
        });
        setRoom(empty());
        setNotice('Post saved.');
        reload(revision + 1);
    }
    async function post(path, body) {
        await api('/listings/manage/' + path, { method: 'POST', body });
        reload(revision + 1);
    }
    function toggle(item) {
        const lifestyle = room.lifestyle.includes(item)
            ? room.lifestyle.filter((value) => value !== item)
            : [...room.lifestyle, item];
        setRoom({ ...room, lifestyle });
    }
    return (
        <main className="shell">
            <div className="panel stack">
                <h1>My posts</h1>
                <p className="muted">
                    Offer a room, an allowed sublet, or a place in your house. Mark a post as filled
                    once someone moves in.
                </p>
                {(error || action.error) && <p role="alert">{error || action.error}</p>}
                {data?.length === 0 && <p>You have not posted anything yet.</p>}
                {data?.map((item) => (
                    <div className="post-row" key={item.id}>
                        <div className="section-top">
                            <span>
                                <strong>{item.title}</strong> · {kindLabels[item.kind]} · RM{' '}
                                {item.rent} ·{' '}
                                {item.hidden
                                    ? 'Hidden by a moderator'
                                    : item.filled
                                      ? 'Filled'
                                      : item.published
                                        ? 'Open'
                                        : 'Not shown'}
                                {item.boosted && ' · Boosted'}
                                {item.open_reports > 0 && ' · Reported'}
                            </span>
                            <span className="actions">
                                <button
                                    onClick={() => {
                                        setRoom({
                                            ...item,
                                            available_from: item.available_from.slice(0, 10),
                                        });
                                        setNotice('');
                                    }}
                                >
                                    Edit
                                </button>
                                <button
                                    disabled={action.busy}
                                    onClick={() =>
                                        action.act(() =>
                                            post(item.id + '/filled', { filled: !item.filled }),
                                        )
                                    }
                                >
                                    {item.filled ? 'Open again' : 'Mark as filled'}
                                </button>
                                {!item.hidden && !item.filled && (
                                    <button
                                        disabled={action.busy}
                                        title="Pretend payment. No money is taken."
                                        onClick={() => action.act(() => post(item.id + '/boost'))}
                                    >
                                        <Zap size={15} />
                                        {item.boosted ? 'Add 7 more days' : 'FlareBoost · RM10'}
                                    </button>
                                )}
                                <button onClick={() => setOpen(open === item.id ? null : item.id)}>
                                    Students who fit
                                </button>
                            </span>
                        </div>
                        {open === item.id && <Fits id={item.id} />}
                    </div>
                ))}
                <p className="muted">
                    FlareBoost is pretend in this demo: no money is taken. It shows your post first
                    for 7 days, but only to students whose budget and needs it already fits.
                </p>
            </div>
            <form
                className="panel stack"
                onSubmit={(e) => {
                    e.preventDefault();
                    action.act(save);
                }}
            >
                <h2>{room.id ? 'Edit post' : 'New post'}</h2>
                <label>
                    What are you offering?
                    <select value={room.kind} onChange={(e) => setRoom({ ...room, kind: e.target.value })}>
                        {Object.entries(kindLabels).map(([value, text]) => (
                            <option key={value} value={value}>
                                {text}
                            </option>
                        ))}
                    </select>
                </label>
                {room.kind === 'sublet' && (
                    <p className="muted">Only post a sublet if your rental agreement allows it.</p>
                )}
                {Object.entries(labels).map(([key, label]) => (
                    <label key={key}>
                        {label}
                        <input
                            required
                            maxLength={500}
                            type={key === 'rent' ? 'number' : 'text'}
                            min="1"
                            max={key === 'rent' ? 100000 : undefined}
                            value={room[key]}
                            onChange={(e) => setRoom({ ...room, [key]: e.target.value })}
                        />
                    </label>
                ))}
                <label>
                    Nearest UNIMAS campus
                    <select value={room.campus} onChange={(e) => setRoom({ ...room, campus: e.target.value })}>
                        <option>UNIMAS East Campus</option>
                        <option>UNIMAS West Campus</option>
                    </select>
                </label>
                <label>
                    Free from
                    <input
                        required
                        type="date"
                        value={room.available_from}
                        onChange={(e) => setRoom({ ...room, available_from: e.target.value })}
                    />
                </label>
                <label>
                    Room type
                    <select
                        value={room.room_type}
                        onChange={(e) => setRoom({ ...room, room_type: e.target.value })}
                    >
                        {['Private room', 'Studio', 'Shared room'].map((type) => (
                            <option key={type}>{type}</option>
                        ))}
                    </select>
                </label>
                <label>
                    Who can live here
                    <select value={room.gender} onChange={(e) => setRoom({ ...room, gender: e.target.value })}>
                        {Object.entries(genderLabels).map(([value, text]) => (
                            <option key={value} value={value}>
                                {text}
                            </option>
                        ))}
                    </select>
                </label>
                <fieldset className="actions">
                    <legend>This home offers</legend>
                    {lifestyleChoices.map((item) => (
                        <label className="check" key={item}>
                            <input
                                type="checkbox"
                                checked={room.lifestyle.includes(item)}
                                onChange={() => toggle(item)}
                            />
                            {item}
                        </label>
                    ))}
                </fieldset>
                <label>
                    Show this post
                    <select
                        value={room.published ? 'public' : 'hidden'}
                        onChange={(e) => setRoom({ ...room, published: e.target.value === 'public' })}
                    >
                        <option value="public">Yes, show it to students</option>
                        <option value="hidden">No, keep it as a draft</option>
                    </select>
                </label>
                <div className="actions">
                    <button className="primary" disabled={action.busy}>
                        Save post
                    </button>
                    <button type="button" onClick={() => setRoom(empty())}>
                        Clear form
                    </button>
                </div>
                <p role="status">{notice}</p>
            </form>
        </main>
    );
}
