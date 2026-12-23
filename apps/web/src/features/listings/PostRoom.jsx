import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';
import { genderLabels, kindLabels } from '../../shared/labels.js';
import { campuses } from '../../../../api/src/shared/choices.js';
import { lifestyleChoices, roomTypes } from '../../../../api/src/features/listings/rules.js';
import { currentUser } from '../accounts/session.js';
import Page from '../../shared/Page.jsx';
import Panel from '../../shared/Panel.jsx';
import CheckList from '../../shared/CheckList.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';
import SelectField from '../../shared/SelectField.jsx';
import SignInFirst from '../../shared/SignInFirst.jsx';
import PhotoPicker from './PhotoPicker.jsx';

const blank = () => ({
    kind: 'room',
    title: '',
    area: 'Desa Ilmu, Kota Samarahan',
    campus: campuses[0],
    transit: '',
    room_type: roomTypes[0],
    rent: '',
    available_from: new Date().toISOString().slice(0, 10),
    gender: 'any',
    facilities: '',
    lifestyle: [],
    rules: '',
    published: true,
});
const same = (value) => [value, value];

export default function PostRoom() {
    const { id } = useParams();
    if (currentUser()?.role !== 'member') return <SignInFirst>to post a room.</SignInFirst>;
    return id ? <EditRoom key={id} id={id} /> : <RoomForm key="new" start={blank()} />;
}

function EditRoom({ id }) {
    const { data, error } = useLoad('/listings/manage');
    const room = data?.find((item) => String(item.id) === id);
    if (room) return <RoomForm start={room} />;
    return (
        <Page>
            <Typography>{error || (data ? 'You have no post here.' : 'Loading your post…')}</Typography>
        </Page>
    );
}

function RoomForm({ start }) {
    const [room, setRoom] = useState(start);
    const [photos, setPhotos] = useState(() => (start.photos || []).map((src) => ({ src })));
    const [removed, setRemoved] = useState([]);
    const navigate = useNavigate();
    const action = useAction();
    const set = (key) => (value) => setRoom((now) => ({ ...now, [key]: value }));
    const text = (key, label, more) => (
        <TextField
            label={label}
            required
            value={room[key]}
            onChange={(event) => set(key)(event.target.value)}
            slotProps={{ htmlInput: { maxLength: 500 } }}
            {...more}
        />
    );
    async function save() {
        const saved = await api('/listings/manage' + (room.id ? '/' + room.id : ''), {
            method: room.id ? 'PUT' : 'POST',
            body: room,
        });
        // Remember the id, so pressing Save again after a failed photo does not post the room twice.
        set('id')(saved.id);
        const address = '/listings/manage/' + saved.id + '/photos';
        for (const src of removed) {
            await api(address + '/' + src.split('/').pop(), { method: 'DELETE' });
            setRemoved((now) => now.filter((item) => item !== src));
        }
        for (const photo of photos.filter((item) => item.blob)) {
            const uploaded = await api(address, { method: 'POST', body: photo.blob });
            setPhotos((now) => now.map((item) => (item === photo ? { src: uploaded.photo } : item)));
        }
        navigate(saved.published && !saved.filled && !saved.hidden ? '/listing/' + saved.id : '/posts');
    }
    return (
        <Page>
            <Panel
                component="form"
                sx={{ maxWidth: 760, mx: 'auto' }}
                onSubmit={(event) => {
                    event.preventDefault();
                    action.act(save);
                }}
            >
                <Typography variant="h1">{start.id ? 'Edit your room' : 'Post a room'}</Typography>
                <PhotoPicker
                    photos={photos}
                    onAdd={(added) => setPhotos((now) => [...now, ...added])}
                    onRemove={(photo) => {
                        setPhotos((now) => now.filter((item) => item !== photo));
                        if (!photo.blob) setRemoved((now) => [...now, photo.src]);
                    }}
                />
                {text('title', 'Title')}
                <SelectField label="Type of post" value={room.kind} onChange={set('kind')} choices={Object.entries(kindLabels)} />
                {room.kind === 'sublet' && (
                    <Alert severity="warning">Only post a sublet if your rental agreement allows it.</Alert>
                )}
                <SelectField label="Room type" value={room.room_type} onChange={set('room_type')} choices={roomTypes.map(same)} />
                {text('rent', 'Monthly rent (RM)', { type: 'number', slotProps: { htmlInput: { min: 1, max: 100000 } } })}
                {text('area', 'Area (do not write the exact address)')}
                <SelectField label="Nearest UNIMAS campus" value={room.campus} onChange={set('campus')} choices={campuses.map(same)} />
                {text('transit', 'Getting to UNIMAS (such as 5 min walk)')}
                {text('available_from', 'Free from', { type: 'date', slotProps: { inputLabel: { shrink: true } } })}
                <SelectField label="Who can live here" value={room.gender} onChange={set('gender')} choices={Object.entries(genderLabels)} />
                {text('facilities', 'Facilities (such as Wi-Fi, parking)')}
                <CheckList label="Living here" choices={lifestyleChoices} chosen={room.lifestyle} onChange={set('lifestyle')} />
                {text('rules', 'House rules', { multiline: true, minRows: 3 })}
                <FormControlLabel
                    label="Show this post to everyone"
                    control={<Switch checked={room.published} onChange={(event) => set('published')(event.target.checked)} />}
                />
                <ErrorNote error={action.error} />
                <Button type="submit" variant="contained" size="large" disabled={action.busy}>
                    {action.busy ? 'Saving…' : start.id ? 'Save changes' : 'Post this room'}
                </Button>
            </Panel>
        </Page>
    );
}
