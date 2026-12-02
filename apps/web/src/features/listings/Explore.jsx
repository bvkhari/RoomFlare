import React, { useState } from 'react';
import { Compass, GraduationCap, Footprints, Wallet, Search, MapPin } from 'lucide-react';
import { useLoad } from '../../shared/useLoad.js';
import { filterRooms } from './filterRooms.js';
import RoomCard from './RoomCard.jsx';

const empty = { campus: '', transit: '', budget: '', type: '' };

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
                    <p>Find rooms and housemates near UNIMAS that fit your budget.</p>
                </div>
            </section>
            <form
                className="searchbar"
                onSubmit={(e) => {
                    e.preventDefault();
                    setFilters({ ...draft, type: filters.type });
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
                    Search rooms
                </button>
            </form>
            <section className="results">
                <div className="section-top">
                    <div>
                        <h2>Explore rooms</h2>
                        <p>
                            {data ? matches.length + ' rooms' : 'Loading rooms…'} near
                            UNIMAS
                        </p>
                    </div>
                    <div className="tabs">
                        {['', 'Private room', 'Studio', 'Shared room'].map((type) => (
                            <button
                                className={filters.type === type ? 'selected' : ''}
                                key={type}
                                onClick={() => setFilters({ ...filters, type })}
                            >
                                {type || 'All rooms'}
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
                        <h3>No matching rooms</h3>
                        <button onClick={reset}>Clear filters</button>
                    </div>
                )}
            </section>
        </main>
    );
}
