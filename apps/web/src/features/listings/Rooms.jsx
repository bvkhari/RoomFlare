import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Compass, MapPin, Plus, Users } from 'lucide-react';
import { useLoad } from '../../shared/useLoad.js';
import { kindLabels } from '../../shared/labels.js';
import { campuses } from '../../../../api/src/shared/choices.js';
import { roomTypes } from '../../../../api/src/features/listings/rules.js';
import Page from '../../shared/Page.jsx';
import Panel from '../../shared/Panel.jsx';
import CardGrid from '../../shared/CardGrid.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';
import FilterBar from '../../shared/FilterBar.jsx';
import SectionTabs from '../../shared/SectionTabs.jsx';
import { filterRooms } from './filterRooms.js';
import RoomCard from './RoomCard.jsx';

const empty = { words: '', kind: '', campus: '', type: '', budget: '', sort: 'newest' };
const same = (value) => [value, value];
const fields = [
    ['kind', 'Type of post', [['', 'All posts'], ...Object.entries(kindLabels)]],
    ['type', 'Room type', [['', 'Any room type'], ...roomTypes.map(same)]],
    ['campus', 'Campus', [['', 'Any campus'], ...campuses.map(same)]],
    ['budget', 'Monthly rent', [['', 'Any rent'], ...['200', '250', '300', '400', '500', '1000'].map((v) => [v, 'Up to RM ' + v])]],
    ['sort', 'Sort by', [['newest', 'Newest first'], ['cheapest', 'Cheapest first']]],
];

export default function Rooms() {
    const { data, error } = useLoad('/listings');
    const [filters, setFilters] = useState(empty);
    const found = filterRooms(data || [], filters);
    return (
        <Page>
            <section className="hero">
                <div className="hero-copy">
                    <Chip
                        icon={<MapPin size={14} color="white" />}
                        label="Desa Ilmu, Kota Samarahan"
                        sx={{ color: 'white', bgcolor: '#23312ed9', border: '1px solid #ffffff4a' }}
                    />
                    <h1>
                        Find a room.
                        <br />
                        <em>Find your people.</em>
                    </h1>
                    <Typography>
                        Browse rooms and message the owner, or meet your next roommate or tenant.
                    </Typography>
                    <Stack direction="row" spacing={1.5} useFlexGap sx={{ mt: 2.5, flexWrap: 'wrap' }}>
                        <Button component={RouterLink} to="/post/room" variant="contained" size="large" startIcon={<Plus size={17} />}>
                            Post a room
                        </Button>
                        <Button component={RouterLink} to="/people" variant="outlined" color="inherit" size="large" startIcon={<Users size={17} />}>
                            Find a roommate or tenant
                        </Button>
                    </Stack>
                </div>
            </section>
            <SectionTabs value="rooms" />
            <FilterBar placeholder="Try Wi-Fi, parking or studio" filters={filters} onChange={setFilters} fields={fields} />
            <Typography variant="h2" sx={{ mb: 2.5 }}>
                Rooms
            </Typography>
            <ErrorNote error={error} />
            {!data && !error && <Typography color="text.secondary">Loading rooms…</Typography>}
            <CardGrid>
                {found.map((room) => (
                    <RoomCard key={room.id} room={room} />
                ))}
            </CardGrid>
            {data && !found.length && (
                <Panel>
                    <Compass />
                    <Typography variant="h3">{data.length ? 'No rooms fit your search' : 'No rooms yet'}</Typography>
                    <div>
                        {data.length ? (
                            <Button variant="outlined" color="secondary" onClick={() => setFilters(empty)}>
                                Clear search
                            </Button>
                        ) : (
                            <Button component={RouterLink} to="/post/room" variant="contained">
                                Post the first room
                            </Button>
                        )}
                    </div>
                </Panel>
            )}
        </Page>
    );
}
