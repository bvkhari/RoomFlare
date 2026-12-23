import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';
import { currentUser } from '../accounts/session.js';
import SafetyNote from '../../shared/SafetyNote.jsx';
import Panel from '../../shared/Panel.jsx';
import Row from '../../shared/Row.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';
import { chatTitle, otherName } from './chatTitle.js';

function Bubble({ item, fromMe }) {
    return (
        <Box
            sx={(theme) => ({
                alignSelf: fromMe ? 'flex-end' : 'flex-start',
                maxWidth: '80%',
                px: 1.75,
                py: 1,
                borderRadius: 3,
                bgcolor: fromMe ? '#fbeee8' : 'background.default',
                border: 1,
                borderColor: 'divider',
                ...theme.applyStyles('dark', { bgcolor: fromMe ? '#3a2a22' : 'background.default' }),
            })}
        >
            <Typography variant="caption" sx={{ fontWeight: 700 }}>
                {item.name}
            </Typography>
            <Typography sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{item.body}</Typography>
        </Box>
    );
}

export default function Conversation({ id }) {
    const [revision, reload] = useState(0);
    const [message, setMessage] = useState('');
    const { data, error } = useLoad('/messaging/' + id, revision);
    const action = useAction();
    if (!data) return <Panel><Typography>{error || 'Loading chat…'}</Typography></Panel>;
    const me = currentUser();
    const other = otherName(data, me);
    async function send() {
        await api('/messaging/' + id, { method: 'POST', body: { message } });
        setMessage('');
        reload(revision + 1);
    }
    async function block() {
        const otherId = data.owner_id === me.id ? data.tenant_id : data.owner_id;
        await api('/safety/blocks/' + otherId, { method: data.blocked_by_me ? 'DELETE' : 'PUT' });
        reload(revision + 1);
    }
    return (
        <Panel>
            <Row>
                <div>
                    <Typography variant="h2">{other}</Typography>
                    <Link component={RouterLink} to={data.listing_id ? '/listing/' + data.listing_id : '/people/' + data.person_id}>
                        {chatTitle(data, me)}
                    </Link>
                </div>
                <Stack direction="row" spacing={1}>
                    <Button variant="outlined" color="secondary" onClick={() => reload(revision + 1)}>
                        Refresh
                    </Button>
                    <Button variant="outlined" disabled={action.busy} onClick={() => action.act(block)}>
                        {data.blocked_by_me ? 'Unblock' : 'Block'} {other}
                    </Button>
                </Stack>
            </Row>
            {data.messages.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                    You can talk now. Say hello!
                </Typography>
            )}
            {data.messages.map((item) => (
                <Bubble key={item.id} item={item} fromMe={item.sender_id === me.id} />
            ))}
            {data.blocked ? (
                <Alert severity="info">This chat is closed because one of you blocked the other.</Alert>
            ) : (
                <Stack
                    component="form"
                    spacing={1.5}
                    onSubmit={(event) => {
                        event.preventDefault();
                        action.act(send);
                    }}
                >
                    <TextField
                        label="Message"
                        required
                        multiline
                        minRows={2}
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        slotProps={{ htmlInput: { maxLength: 1500 } }}
                    />
                    <div>
                        <Button type="submit" variant="contained" disabled={action.busy}>
                            Send message
                        </Button>
                    </div>
                </Stack>
            )}
            <ErrorNote error={action.error} />
            <SafetyNote />
        </Panel>
    );
}
