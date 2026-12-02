import React, { useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { Zap } from 'lucide-react';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';
import { kindLabels, genderLabels, showDate } from '../../shared/labels.js';
import { lifestyleChoices } from '../../../../api/src/features/flares/match.js';
import { currentUser } from '../accounts/session.js';
import Page from '../../shared/Page.jsx';
import Panel from '../../shared/Panel.jsx';
import CheckList from '../../shared/CheckList.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';
import SignInFirst from '../../shared/SignInFirst.jsx';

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

function Row({ children }) {
    return (
        <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={1.5}
            sx={{ justifyContent: 'space-between', alignItems: { md: 'center' } }}
        >
            {children}
        </Stack>
    );
}

function postStatus(item) {
    if (item.hidden) return <Chip color="error" label="Hidden by a moderator" />;
    if (item.filled) return <Chip label="Filled" />;
    if (item.published) return <Chip color="success" variant="outlined" label="Open" />;
    return <Chip variant="outlined" label="Not shown" />;
}

function Fits({ id }) {
    const [revision, reload] = useState(0);
    const { data, error } = useLoad('/listings/manage/' + id + '/fits', revision);
    const action = useAction();
    async function invite(studentId) {
        await api('/matches/invite', { method: 'POST', body: { listingId: id, studentId } });
        reload(revision + 1);
    }
    return (
        <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
            <Stack spacing={1.5}>
                <ErrorNote error={error} />
                {data?.length === 0 && (
                    <Typography variant="body2" color="text.secondary">
                        No Room Flares fit this post yet.
                    </Typography>
                )}
                {data?.map((flare) => (
                    <Row key={flare.student_id}>
                        <Typography>
                            <strong>{flare.name}</strong> · up to RM {flare.max_rent} · moving in{' '}
                            {showDate(flare.move_in)}
                            {flare.needs.length > 0 && ' · needs ' + flare.needs.join(', ')}
                        </Typography>
                        {flare.interest === 'matched' ? (
                            <Chip color="success" label="Matched" />
                        ) : flare.interest === 'declined' ? (
                            <Chip label="Declined" />
                        ) : flare.interest === 'waiting' ? (
                            <Chip
                                color="warning"
                                variant="outlined"
                                label={flare.started_by_me ? 'Invited' : 'Interested · see Matches'}
                            />
                        ) : (
                            <Button
                                variant="contained"
                                size="small"
                                disabled={action.busy}
                                onClick={() => action.act(() => invite(flare.student_id))}
                            >
                                Invite to talk
                            </Button>
                        )}
                    </Row>
                ))}
                <ErrorNote error={action.error} />
            </Stack>
        </Paper>
    );
}

export default function Manage() {
    const [room, setRoom] = useState(empty);
    const [revision, reload] = useState(0);
    const [notice, setNotice] = useState('');
    const [open, setOpen] = useState(null);
    const { data, error } = useLoad('/listings/manage', revision);
    const action = useAction();
    if (currentUser()?.role !== 'student') return <SignInFirst>to post a room.</SignInFirst>;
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
    function field(key) {
        return (e) => setRoom({ ...room, [key]: e.target.value });
    }
    return (
        <Page>
            <Panel>
                <Typography variant="h1">My posts</Typography>
                <Typography variant="body2" color="text.secondary">
                    Offer a room, an allowed sublet, or a place in your house. Mark a post as filled
                    once someone moves in.
                </Typography>
                <ErrorNote error={error || action.error} />
                {data?.length === 0 && <Alert severity="info">You have not posted anything yet.</Alert>}
                {data?.map((item) => (
                    <Stack spacing={1.5} key={item.id}>
                        <Divider />
                        <Row>
                            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
                                <Typography>
                                    <strong>{item.title}</strong> · {kindLabels[item.kind]} · RM {item.rent}
                                </Typography>
                                {postStatus(item)}
                                {item.boosted && <Chip color="primary" icon={<Zap size={12} />} label="Boosted" />}
                                {item.open_reports > 0 && <Chip color="error" variant="outlined" label="Reported" />}
                            </Stack>
                            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                                <Button
                                    variant="outlined"
                                    color="secondary"
                                    size="small"
                                    onClick={() => {
                                        setRoom({
                                            ...item,
                                            available_from: item.available_from.slice(0, 10),
                                        });
                                        setNotice('');
                                    }}
                                >
                                    Edit
                                </Button>
                                <Button
                                    variant="outlined"
                                    color="secondary"
                                    size="small"
                                    disabled={action.busy}
                                    onClick={() =>
                                        action.act(() => post(item.id + '/filled', { filled: !item.filled }))
                                    }
                                >
                                    {item.filled ? 'Open again' : 'Mark as filled'}
                                </Button>
                                {!item.hidden && !item.filled && (
                                    <Tooltip title="Pretend payment. No money is taken.">
                                        <span>
                                            <Button
                                                variant="contained"
                                                size="small"
                                                startIcon={<Zap size={15} />}
                                                disabled={action.busy}
                                                onClick={() => action.act(() => post(item.id + '/boost'))}
                                            >
                                                {item.boosted ? 'Add 7 more days' : 'FlareBoost · RM10'}
                                            </Button>
                                        </span>
                                    </Tooltip>
                                )}
                                <Button
                                    size="small"
                                    color="secondary"
                                    onClick={() => setOpen(open === item.id ? null : item.id)}
                                >
                                    Students who fit
                                </Button>
                            </Stack>
                        </Row>
                        <Collapse in={open === item.id} unmountOnExit>
                            <Fits id={item.id} />
                        </Collapse>
                    </Stack>
                ))}
                <Typography variant="body2" color="text.secondary">
                    FlareBoost is pretend in this demo: no money is taken. It shows your post first
                    for 7 days, but only to students whose budget and needs it already fits.
                </Typography>
            </Panel>
            <Panel
                component="form"
                onSubmit={(e) => {
                    e.preventDefault();
                    action.act(save);
                }}
            >
                <Typography variant="h2">{room.id ? 'Edit post' : 'New post'}</Typography>
                <TextField select label="What are you offering?" value={room.kind} onChange={field('kind')}>
                    {Object.entries(kindLabels).map(([value, text]) => (
                        <MenuItem key={value} value={value}>
                            {text}
                        </MenuItem>
                    ))}
                </TextField>
                {room.kind === 'sublet' && (
                    <Alert severity="warning">Only post a sublet if your rental agreement allows it.</Alert>
                )}
                {Object.entries(labels).map(([key, label]) => (
                    <TextField
                        key={key}
                        label={label}
                        required
                        type={key === 'rent' ? 'number' : 'text'}
                        value={room[key]}
                        onChange={field(key)}
                        slotProps={{
                            htmlInput:
                                key === 'rent' ? { min: 1, max: 100000 } : { maxLength: 500 },
                        }}
                    />
                ))}
                <TextField select label="Nearest UNIMAS campus" value={room.campus} onChange={field('campus')}>
                    <MenuItem value="UNIMAS East Campus">UNIMAS East Campus</MenuItem>
                    <MenuItem value="UNIMAS West Campus">UNIMAS West Campus</MenuItem>
                </TextField>
                <TextField
                    label="Free from"
                    required
                    type="date"
                    value={room.available_from}
                    onChange={field('available_from')}
                    slotProps={{ inputLabel: { shrink: true } }}
                />
                <TextField select label="Room type" value={room.room_type} onChange={field('room_type')}>
                    {['Private room', 'Studio', 'Shared room'].map((type) => (
                        <MenuItem key={type} value={type}>
                            {type}
                        </MenuItem>
                    ))}
                </TextField>
                <TextField select label="Who can live here" value={room.gender} onChange={field('gender')}>
                    {Object.entries(genderLabels).map(([value, text]) => (
                        <MenuItem key={value} value={value}>
                            {text}
                        </MenuItem>
                    ))}
                </TextField>
                <CheckList
                    label="This home offers"
                    choices={lifestyleChoices}
                    chosen={room.lifestyle}
                    onToggle={toggle}
                />
                <TextField
                    select
                    label="Show this post"
                    value={room.published ? 'public' : 'hidden'}
                    onChange={(e) => setRoom({ ...room, published: e.target.value === 'public' })}
                >
                    <MenuItem value="public">Yes, show it to students</MenuItem>
                    <MenuItem value="hidden">No, keep it as a draft</MenuItem>
                </TextField>
                <Stack direction="row" spacing={1.25}>
                    <Button type="submit" variant="contained" disabled={action.busy}>
                        Save post
                    </Button>
                    <Button variant="outlined" color="secondary" onClick={() => setRoom(empty())}>
                        Clear form
                    </Button>
                </Stack>
                {notice && <Alert severity="success">{notice}</Alert>}
            </Panel>
        </Page>
    );
}
