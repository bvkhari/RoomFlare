import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Compass, GraduationCap, Footprints, Wallet, Search, MapPin, Flame } from 'lucide-react';
import { useLoad } from '../../shared/useLoad.js';
import { filterRooms } from './filterRooms.js';
import RoomCard from './RoomCard.jsx';
import { kindLabels } from '../../shared/labels.js';
import { currentUser } from '../accounts/session.js';
import Page from '../../shared/Page.jsx';
import Panel from '../../shared/Panel.jsx';
import CardGrid from '../../shared/CardGrid.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';

const empty = { campus: '', transit: '', budget: '', kind: '' };

function Filter({ label, icon: Icon, value, onChange, choices, placeholder }) {
    return (
        <TextField
            select
            label={label}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            slotProps={{
                inputLabel: { shrink: true },
                select: { displayEmpty: true },
                input: { startAdornment: <Box sx={{ color: 'primary.main', display: 'flex', mr: 1 }}><Icon size={18} /></Box> },
            }}
        >
            <MenuItem value="">{placeholder}</MenuItem>
            {choices.map(([value, text]) => (
                <MenuItem key={value} value={value}>
                    {text}
                </MenuItem>
            ))}
        </TextField>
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
                        <em>Feel at home.</em>
                    </h1>
                    <Typography>
                        Post a Room Flare with your budget, area and move-in date. We show you
                        only the rooms and housemates that fit.
                    </Typography>
                    <Button
                        component={RouterLink}
                        to={currentUser() ? '/flare' : '/account'}
                        variant="contained"
                        size="large"
                        startIcon={<Flame size={17} />}
                        sx={{ mt: 2.5 }}
                    >
                        Post your Room Flare
                    </Button>
                </div>
            </section>
            <Paper
                component="form"
                elevation={0}
                onSubmit={(e) => {
                    e.preventDefault();
                    setFilters({ ...draft, kind: filters.kind });
                }}
                sx={{
                    position: 'relative',
                    mt: { xs: -2, sm: -3.25 },
                    mx: { xs: 1, sm: '3%' },
                    p: 2,
                    borderRadius: 3.5,
                    boxShadow: '0 8px 22px #222b2410',
                    display: 'grid',
                    gap: 1.5,
                    alignItems: 'center',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr auto' },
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
                <Button type="submit" variant="contained" size="large" startIcon={<Search size={17} />}>
                    Search
                </Button>
            </Paper>
            <Box component="section" sx={{ py: 4.5 }}>
                <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    spacing={2}
                    sx={{ justifyContent: 'space-between', alignItems: { md: 'flex-end' }, mb: 2.5 }}
                >
                    <Typography variant="h2">Explore posts</Typography>
                    <Tabs
                        value={filters.kind || 'all'}
                        onChange={(e, kind) => setFilters({ ...filters, kind: kind === 'all' ? '' : kind })}
                        variant="scrollable"
                        allowScrollButtonsMobile
                        aria-label="Type of post"
                    >
                        {['all', 'room', 'sublet', 'housemate'].map((kind) => (
                            <Tab key={kind} value={kind} label={kindLabels[kind] || 'All posts'} />
                        ))}
                    </Tabs>
                </Stack>
                <ErrorNote error={error} />
                {!data && !error && <Typography color="text.secondary">Loading posts…</Typography>}
                <CardGrid>
                    {matches.map((room) => (
                        <RoomCard key={room.id} room={room} />
                    ))}
                </CardGrid>
                {data && !rooms.length && (
                    <Panel>
                        <Compass />
                        <Typography variant="h3">No posts yet</Typography>
                        <Typography color="text.secondary">
                            Rooms, sublets and housemate posts will show here once students add them.
                        </Typography>
                    </Panel>
                )}
                {rooms.length > 0 && !matches.length && (
                    <Panel>
                        <Compass />
                        <Typography variant="h3">No posts fit these filters</Typography>
                        <div>
                            <Button variant="outlined" color="secondary" onClick={reset}>
                                Clear filters
                            </Button>
                        </div>
                    </Panel>
                )}
            </Box>
        </Page>
    );
}
