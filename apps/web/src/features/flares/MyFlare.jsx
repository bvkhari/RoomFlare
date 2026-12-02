import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame } from 'lucide-react';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';
import { areaChoices, showDate } from '../../shared/labels.js';
import SafetyNote from '../../shared/SafetyNote.jsx';
import RoomCard from '../listings/RoomCard.jsx';
import { currentUser } from '../accounts/session.js';

const blank = { max_rent: '', area: '', move_in: '', housemates: 'any', needs: [], note: '' };

export default function MyFlare() {
    const [revision, reload] = useState(0);
    const { data, error } = useLoad('/flares', revision);
    const matches = useLoad('/flares/matches', revision);
    const [form, setForm] = useState(blank);
    const [editing, setEditing] = useState(false);
    const [notice, setNotice] = useState('');
    const action = useAction();
    useEffect(() => {
        if (!data) return;
        setForm(data.flare ? { ...data.flare, move_in: data.flare.move_in.slice(0, 10) } : blank);
        setEditing(!data.flare);
    }, [data]);
    if (currentUser()?.role !== 'student')
        return (
            <main className="shell panel">
                <Link to="/account">Sign in as a student</Link> to post a Room Flare.
            </main>
        );
    async function save() {
        await api('/flares', { method: 'PUT', body: form });
        setNotice('Your Room Flare is live.');
        reload(revision + 1);
    }
    async function remove() {
        await api('/flares', { method: 'DELETE' });
        setNotice('Your Room Flare is removed.');
        reload(revision + 1);
    }
    function toggleNeed(need) {
        const needs = form.needs.includes(need)
            ? form.needs.filter((item) => item !== need)
            : [...form.needs, need];
        setForm({ ...form, needs });
    }
    const flare = data?.flare;
    return (
        <main className="shell results">
            <h1>
                <Flame /> My Room Flare
            </h1>
            {error && <p role="alert">{error}</p>}
            {flare && !editing && (
                <section className="panel stack">
                    <p>
                        Up to <strong>RM {flare.max_rent}</strong> a month ·{' '}
                        {areaChoices.find(([value]) => value === flare.area)?.[1]} · Move in by{' '}
                        {showDate(flare.move_in)} · Housemates:{' '}
                        {flare.housemates === 'any' ? 'anyone' : flare.housemates + ' only'}
                    </p>
                    {flare.needs.length > 0 && <p>Must have: {flare.needs.join(', ')}</p>}
                    {flare.note && <p className="muted">{flare.note}</p>}
                    <div className="actions">
                        <button onClick={() => setEditing(true)}>Change my Room Flare</button>
                        <button disabled={action.busy} onClick={() => action.act(remove)}>
                            Remove it
                        </button>
                    </div>
                    <p role="status">{notice}</p>
                </section>
            )}
            {data && editing && (
                <form
                    className="panel stack"
                    onSubmit={(e) => {
                        e.preventDefault();
                        action.act(save);
                    }}
                >
                    <p>
                        Tell other students what you need. Posters whose room fits can also invite
                        you. Only your first name, budget, move-in date and needs are shown.
                    </p>
                    <label>
                        Highest monthly rent (RM)
                        <input
                            required
                            type="number"
                            min="1"
                            max="100000"
                            value={form.max_rent}
                            onChange={(e) => setForm({ ...form, max_rent: e.target.value })}
                        />
                    </label>
                    <label>
                        Preferred area
                        <select
                            value={form.area}
                            onChange={(e) => setForm({ ...form, area: e.target.value })}
                        >
                            {areaChoices.map(([value, text]) => (
                                <option key={value} value={value}>
                                    {text}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Move-in date
                        <input
                            required
                            type="date"
                            value={form.move_in}
                            onChange={(e) => setForm({ ...form, move_in: e.target.value })}
                        />
                    </label>
                    <label>
                        Who I want to live with
                        <select
                            value={form.housemates}
                            onChange={(e) => setForm({ ...form, housemates: e.target.value })}
                        >
                            <option value="any">Anyone</option>
                            <option value="female">Female students only</option>
                            <option value="male">Male students only</option>
                        </select>
                    </label>
                    <fieldset className="actions">
                        <legend>Must have</legend>
                        {data.lifestyleChoices.map((need) => (
                            <label className="check" key={need}>
                                <input
                                    type="checkbox"
                                    checked={form.needs.includes(need)}
                                    onChange={() => toggleNeed(need)}
                                />
                                {need}
                            </label>
                        ))}
                    </fieldset>
                    <label>
                        Anything else (optional)
                        <textarea
                            maxLength={500}
                            value={form.note}
                            onChange={(e) => setForm({ ...form, note: e.target.value })}
                        />
                    </label>
                    <div className="actions">
                        <button className="primary" disabled={action.busy}>
                            {flare ? 'Save changes' : 'Post my Room Flare'}
                        </button>
                        {flare && (
                            <button type="button" onClick={() => setEditing(false)}>
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            )}
            {action.error && <p role="alert">{action.error}</p>}
            {flare && (
                <section className="results">
                    <div className="section-top">
                        <div>
                            <h2>Rooms that fit</h2>
                            <p>
                                Every post here is within your budget and area, free by your
                                move-in date, and meets your must-haves. Boosted posts come first,
                                but never skip these rules.
                            </p>
                        </div>
                    </div>
                    {matches.error && <p role="alert">{matches.error}</p>}
                    {matches.data?.length === 0 && (
                        <p className="panel">
                            Nothing fits yet. Try a higher budget or fewer must-haves.
                        </p>
                    )}
                    <div className="grid">
                        {matches.data?.map((room) => (
                            <RoomCard key={room.id} room={room} />
                        ))}
                    </div>
                    <SafetyNote />
                </section>
            )}
        </main>
    );
}
