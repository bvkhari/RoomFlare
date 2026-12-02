import React, { useEffect, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Flame } from 'lucide-react';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';
import { areaChoices, showDate } from '../../shared/labels.js';
import SafetyNote from '../../shared/SafetyNote.jsx';
import Page from '../../shared/Page.jsx';
import Panel from '../../shared/Panel.jsx';
import CardGrid from '../../shared/CardGrid.jsx';
import CheckList from '../../shared/CheckList.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';
import SignInFirst from '../../shared/SignInFirst.jsx';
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
    if (currentUser()?.role !== 'student') return <SignInFirst>to post a Room Flare.</SignInFirst>;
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
        <Page>
            <Typography variant="h1" sx={{ display: 'flex', alignItems: 'center', gap: 1.5, '& svg': { color: 'primary.main' } }}>
                <Flame size={36} /> My Room Flare
            </Typography>
            <ErrorNote error={error} />
            {flare && !editing && (
                <Panel>
                    <Typography>
                        Up to <strong>RM {flare.max_rent}</strong> a month ·{' '}
                        {areaChoices.find(([value]) => value === flare.area)?.[1]} · Move in by{' '}
                        {showDate(flare.move_in)} · Housemates:{' '}
                        {flare.housemates === 'any' ? 'anyone' : flare.housemates + ' only'}
                    </Typography>
                    {flare.needs.length > 0 && (
                        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
                            <Typography>Must have:</Typography>
                            {flare.needs.map((need) => (
                                <Chip key={need} label={need} color="success" variant="outlined" />
                            ))}
                        </Stack>
                    )}
                    {flare.note && (
                        <Typography variant="body2" color="text.secondary">
                            {flare.note}
                        </Typography>
                    )}
                    <Stack direction="row" spacing={1.25}>
                        <Button variant="contained" onClick={() => setEditing(true)}>
                            Change my Room Flare
                        </Button>
                        <Button variant="outlined" color="secondary" disabled={action.busy} onClick={() => action.act(remove)}>
                            Remove it
                        </Button>
                    </Stack>
                    {notice && <Alert severity="success">{notice}</Alert>}
                </Panel>
            )}
            {data && editing && (
                <Panel
                    component="form"
                    onSubmit={(e) => {
                        e.preventDefault();
                        action.act(save);
                    }}
                >
                    <Typography>
                        Tell other students what you need. Posters whose room fits can also invite
                        you. Only your first name, budget, move-in date and needs are shown.
                    </Typography>
                    <TextField
                        label="Highest monthly rent (RM)"
                        required
                        type="number"
                        value={form.max_rent}
                        onChange={(e) => setForm({ ...form, max_rent: e.target.value })}
                        slotProps={{ htmlInput: { min: 1, max: 100000 } }}
                    />
                    <TextField
                        select
                        label="Preferred area"
                        value={form.area}
                        onChange={(e) => setForm({ ...form, area: e.target.value })}
                        slotProps={{ inputLabel: { shrink: true }, select: { displayEmpty: true } }}
                    >
                        {areaChoices.map(([value, text]) => (
                            <MenuItem key={value} value={value}>
                                {text}
                            </MenuItem>
                        ))}
                    </TextField>
                    <TextField
                        label="Move-in date"
                        required
                        type="date"
                        value={form.move_in}
                        onChange={(e) => setForm({ ...form, move_in: e.target.value })}
                        slotProps={{ inputLabel: { shrink: true } }}
                    />
                    <TextField
                        select
                        label="Who I want to live with"
                        value={form.housemates}
                        onChange={(e) => setForm({ ...form, housemates: e.target.value })}
                    >
                        <MenuItem value="any">Anyone</MenuItem>
                        <MenuItem value="female">Female students only</MenuItem>
                        <MenuItem value="male">Male students only</MenuItem>
                    </TextField>
                    <CheckList
                        label="Must have"
                        choices={data.lifestyleChoices}
                        chosen={form.needs}
                        onToggle={toggleNeed}
                    />
                    <TextField
                        label="Anything else (optional)"
                        multiline
                        minRows={3}
                        value={form.note}
                        onChange={(e) => setForm({ ...form, note: e.target.value })}
                        slotProps={{ htmlInput: { maxLength: 500 } }}
                    />
                    <Stack direction="row" spacing={1.25}>
                        <Button type="submit" variant="contained" disabled={action.busy}>
                            {flare ? 'Save changes' : 'Post my Room Flare'}
                        </Button>
                        {flare && (
                            <Button variant="outlined" color="secondary" onClick={() => setEditing(false)}>
                                Cancel
                            </Button>
                        )}
                    </Stack>
                    {notice && <Alert severity="success">{notice}</Alert>}
                </Panel>
            )}
            <ErrorNote error={action.error} />
            {flare && (
                <Box component="section" sx={{ py: 4 }}>
                    <Typography variant="h2">Rooms that fit</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                        Every post here is within your budget and area, free by your move-in date,
                        and meets your must-haves. Boosted posts come first, but never skip these
                        rules.
                    </Typography>
                    <ErrorNote error={matches.error} />
                    {matches.data?.length === 0 && (
                        <Alert severity="info">Nothing fits yet. Try a higher budget or fewer must-haves.</Alert>
                    )}
                    <CardGrid>
                        {matches.data?.map((room) => (
                            <RoomCard key={room.id} room={room} />
                        ))}
                    </CardGrid>
                    <SafetyNote />
                </Box>
            )}
        </Page>
    );
}
