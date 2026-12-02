import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, GraduationCap, Footprints, Wallet, Search, MapPin, Flame } from 'lucide-react';
import { useLoad } from '../../shared/useLoad.js';
import { filterRooms } from './filterRooms.js';
import RoomCard from './RoomCard.jsx';
import { kindLabels } from '../../shared/labels.js';
import { currentUser } from '../accounts/session.js';

const empty = { campus: '', transit: '', budget: '', kind: '' };

function Filter({ label, icon: Icon, value, onChange, choices, placeholder }) {
    return (
        <label className="filter">
            <Icon size={18} />
            <span>
                {label}
                <select value={value} onChange={(e) => onChange(e.target.value)}>
                    <option value="">{placeholder}</option>
                    {choices.map(([value, text]) => (
                        <option key={value} value={value}>
                            {text}
                        </option>
                    ))}
                </select>
            </span>
        </label>
    );
}

export default function Explore() {
    const { data, error } = useLoad('/listings');
    const rooms = data || [];
    const [draft, setDraft] = useState(empty);
    const [filters, setFilters] = useState(empty);
    const matches = filterRooms(rooms, filters);
    function options(field) {
        return [...new Set(rooms.map((room) => room[field]))].map((value) => [value, value]);
    }
    function change(field, value) {
        setDraft({ ...draft, [field]: value });
    }
    function reset() {
        setDraft(empty);
        setFilters(empty);
    }
    return (
        <main className="shell">
            <section className="hero">
                <div className="hero-copy">
                    <span className="location">
                        <MapPin size={14} /> Desa Ilmu, Kota Samarahan
                    </span>
                    <h1>
                        Find a room.
                        <br />
                        <em>Feel at home.</em>
                    </h1>
                    <p>
                        Post a Room Flare with your budget, area and move-in date. We show you
                        only the rooms and housemates that fit.
                    </p>
                    <Link
                        className="button primary hero-button"
                        to={currentUser() ? '/flare' : '/account'}
                    >
                        <Flame size={17} /> Post your Room Flare
                    </Link>
                </div>
            </section>
            <form
                className="searchbar"
                onSubmit={(e) => {
                    e.preventDefault();
                    setFilters({ ...draft, kind: filters.kind });
                }}
            >
                <Filter
                    label="Campus"
                    icon={GraduationCap}
                    value={draft.campus}
                    onChange={(v) => change('campus', v)}
                    choices={options('campus')}
                    placeholder="Any campus"
                />
                <Filter
                    label="Getting there"
                    icon={Footprints}
                    value={draft.transit}
                    onChange={(v) => change('transit', v)}
                    choices={options('transit')}
                    placeholder="Any distance"
                />
                <Filter
                    label="Monthly rent"
                    icon={Wallet}
                    value={draft.budget}
                    onChange={(v) => change('budget', v)}
                    choices={['200', '250', '300', '400', '500'].map((v) => [v, 'Up to RM ' + v])}
                    placeholder="Any budget"
                />
                <button className="primary">
                    <Search size={17} />
                    Search
                </button>
            </form>
            <section className="results">
                <div className="section-top">
                    <div>
                        <h2>Explore posts</h2>
                        <p>
                            {data ? matches.length + ' open posts' : 'Loading posts…'} in Desa
                            Ilmu. Boosted posts are shown first.
                        </p>
                    </div>
                    <div className="tabs">
                        {['', 'room', 'sublet', 'housemate'].map((kind) => (
                            <button
                                className={filters.kind === kind ? 'selected' : ''}
                                key={kind}
                                onClick={() => setFilters({ ...filters, kind })}
                            >
                                {kindLabels[kind] || 'All posts'}
                            </button>
                        ))}
                    </div>
                </div>
                {error && <p role="alert">{error}</p>}
                <div className="grid">
                    {matches.map((room) => (
                        <RoomCard key={room.id} room={room} />
                    ))}
                </div>
                {data && !matches.length && (
                    <div className="panel">
                        <Compass />
                        <h3>No posts fit these filters</h3>
                        <button onClick={reset}>Clear filters</button>
                    </div>
                )}
            </section>
        </main>
    );
}
