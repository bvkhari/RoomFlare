import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';
import { areaChoices, genderLabels } from '../../shared/labels.js';
import { habitChoices } from '../../../../api/src/features/people/rules.js';
import { currentUser } from '../accounts/session.js';
import Page from '../../shared/Page.jsx';
import Panel from '../../shared/Panel.jsx';
import CheckList from '../../shared/CheckList.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';
import SelectField from '../../shared/SelectField.jsx';
import SignInFirst from '../../shared/SignInFirst.jsx';

const blank = {
    as_roommate: false,
    as_tenant: false,
    intro: '',
    max_rent: '',
    area: '',
    move_in: '',
    housemates: 'any',
    habits: [],
    published: true,
};
const roles = { 'A roommate (I share a home with you)': 'as_roommate', 'A tenant (I rent your room)': 'as_tenant' };

export default function PostPerson() {
    if (currentUser()?.role !== 'member') return <SignInFirst>to post about yourself.</SignInFirst>;
    return <LoadMine />;
}

function LoadMine() {
    const { data, error, loading } = useLoad('/people/mine');
    if (loading || error)
        return (
            <Page>
                <Typography>{error || 'Loading your post…'}</Typography>
            </Page>
        );
    return <PersonForm start={data || blank} />;
}

function PersonForm({ start }) {
    const [person, setPerson] = useState(start);
    const navigate = useNavigate();
    const action = useAction();
    const set = (key) => (value) => setPerson((now) => ({ ...now, [key]: value }));
    async function save() {
        if (!person.as_roommate && !person.as_tenant) throw new Error('Choose roommate, tenant or both.');
        const saved = await api('/people/mine', { method: 'PUT', body: person });
        navigate(saved.published && !saved.hidden ? '/people/' + saved.id : '/posts');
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
                <Typography variant="h1">{start.id ? 'Edit your post' : 'Post about yourself'}</Typography>
                <Alert severity="info">
                    Everyone can see this post, with your first name and gender. Do not write your
                    phone number or address.
                </Alert>
                <CheckList
                    label="I want to be (choose one or both)"
                    choices={Object.keys(roles)}
                    chosen={Object.keys(roles).filter((text) => person[roles[text]])}
                    onChange={(chosen) =>
                        setPerson((now) => ({
                            ...now,
                            ...Object.fromEntries(Object.entries(roles).map(([text, key]) => [key, chosen.includes(text)])),
                        }))
                    }
                />
                <TextField
                    label="About you"
                    required
                    multiline
                    minRows={3}
                    value={person.intro}
                    onChange={(event) => set('intro')(event.target.value)}
                    helperText={'What do you do, and what are you like to live with? ' + person.intro.length + '/500'}
                    slotProps={{ htmlInput: { maxLength: 500 } }}
                />
                <TextField
                    label="Highest monthly rent (RM)"
                    required
                    type="number"
                    value={person.max_rent}
                    onChange={(event) => set('max_rent')(event.target.value)}
                    slotProps={{ htmlInput: { min: 1, max: 100000 } }}
                />
                <SelectField label="Area" value={person.area} onChange={set('area')} choices={areaChoices} />
                <TextField
                    label="Move-in date"
                    required
                    type="date"
                    value={person.move_in}
                    onChange={(event) => set('move_in')(event.target.value)}
                    slotProps={{ inputLabel: { shrink: true } }}
                />
                <SelectField
                    label="Who I want to live with"
                    value={person.housemates}
                    onChange={set('housemates')}
                    choices={Object.entries(genderLabels)}
                />
                <CheckList label="My living habits" choices={habitChoices} chosen={person.habits} onChange={set('habits')} />
                <FormControlLabel
                    label="Show my post to everyone"
                    control={<Switch checked={person.published} onChange={(event) => set('published')(event.target.checked)} />}
                />
                <ErrorNote error={action.error} />
                <Button type="submit" variant="contained" size="large" disabled={action.busy}>
                    {start.id ? 'Save changes' : 'Post about me'}
                </Button>
            </Panel>
        </Page>
    );
}
