import React, { useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';
import { currentUser } from '../accounts/session.js';
import SafetyNote from '../../shared/SafetyNote.jsx';
import Page from '../../shared/Page.jsx';
import Panel from '../../shared/Panel.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';
import SignInFirst from '../../shared/SignInFirst.jsx';

function Conversation({ id }) {
    const [revision, reload] = useState(0);
    const [message, setMessage] = useState('');
    const { data, error } = useLoad('/messaging/' + id, revision);
    const action = useAction();
    async function send() {
        await api('/messaging/' + id, { method: 'POST', body: { message } });
        setMessage('');
        reload(revision + 1);
    }
    async function block() {
        await api('/safety/blocks/' + data.other_id, {
            method: data.blocked_by_me ? 'DELETE' : 'PUT',
        });
        reload(revision + 1);
    }
    if (!data) return <Typography>{error || 'Loading chat…'}</Typography>;
    const me = currentUser();
    const other = me.id === data.tenant_id ? data.poster : data.seeker;
    return (
        <Panel>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
            >
                <Typography variant="h2">
                    <Link component={RouterLink} to={'/listing/' + data.listing_id} color="inherit">
                        {data.title}
                    </Link>
                </Typography>
                <Stack direction="row" spacing={1}>
                    <Button variant="outlined" color="secondary" onClick={() => reload(revision + 1)}>
                        Refresh
                    </Button>
                    <Button variant="outlined" color="primary" disabled={action.busy} onClick={() => action.act(block)}>
                        {data.blocked_by_me ? 'Unblock ' + other : 'Block ' + other}
                    </Button>
                </Stack>
            </Stack>
            <Typography variant="body2" color="text.secondary">
                {data.seeker} and {data.poster} matched and agreed to talk.
            </Typography>
            {data.messages.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                    Say hello and ask about the room.
                </Typography>
            )}
            {data.messages.map((item) => {
                const fromMe = item.sender_id === me.id;
                return (
                    <Box
                        key={item.id}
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
                        <Typography>{item.body}</Typography>
                    </Box>
                );
            })}
            {data.blocked ? (
                <Alert severity="info">This chat is closed because one of you blocked the other.</Alert>
            ) : (
                <Stack
                    component="form"
                    spacing={1.5}
                    onSubmit={(e) => {
                        e.preventDefault();
                        action.act(send);
                    }}
                >
                    <TextField
                        label="Message"
                        required
                        multiline
                        minRows={2}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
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

export default function Matches() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [revision, reload] = useState(0);
    const { data, error } = useLoad('/matches', revision);
    const action = useAction();
    const me = currentUser();
    if (me?.role !== 'member') return <SignInFirst>to see your matches.</SignInFirst>;
    async function answer(item, choice) {
        const result = await api('/matches/' + item.id + '/' + choice, { method: 'POST' });
        reload(revision + 1);
        if (result.conversation_id) navigate('/matches/' + result.conversation_id);
    }
    const other = (item) => (item.student_id === me.id ? item.poster : item.seeker);
    const toMe = data?.filter((item) => item.status === 'waiting' && item.started_by !== me.id);
    const fromMe = data?.filter((item) => item.status === 'waiting' && item.started_by === me.id);
    const matched = data?.filter((item) => item.status === 'matched');
    return (
        <Page>
            <Typography variant="h1">Matches</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                A match means you both agreed to talk. It is not a booking, and nobody pays through
                RoomFlare.
            </Typography>
            <ErrorNote error={error || action.error} />
            <Panel>
                <Typography variant="h2">Waiting for you</Typography>
                {toMe?.length === 0 && (
                    <Typography variant="body2" color="text.secondary">
                        Nobody is waiting for your answer.
                    </Typography>
                )}
                {toMe?.map((item) => (
                    <Stack
                        key={item.id}
                        direction={{ xs: 'column', sm: 'row' }}
                        spacing={1.5}
                        sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
                    >
                        <Typography>
                            <strong>{other(item)}</strong>{' '}
                            {item.student_id === me.id ? 'invited you to talk about' : 'is interested in'}{' '}
                            <Link component={RouterLink} to={'/listing/' + item.listing_id}>
                                {item.title}
                            </Link>
                        </Typography>
                        <Stack direction="row" spacing={1}>
                            <Button
                                variant="contained"
                                disabled={action.busy}
                                onClick={() => action.act(() => answer(item, 'accept'))}
                            >
                                Accept and chat
                            </Button>
                            <Button
                                variant="outlined"
                                color="secondary"
                                disabled={action.busy}
                                onClick={() => action.act(() => answer(item, 'decline'))}
                            >
                                No thanks
                            </Button>
                        </Stack>
                    </Stack>
                ))}
                {fromMe?.length > 0 && <Typography variant="h3">Waiting for them</Typography>}
                {fromMe?.map((item) => (
                    <Typography key={item.id}>
                        {item.title} · waiting for {other(item)}
                    </Typography>
                ))}
            </Panel>
            <Panel>
                <Typography variant="h2">Chats</Typography>
                {matched?.length === 0 && (
                    <Typography variant="body2" color="text.secondary">
                        When you and another person both agree, a chat opens here.
                    </Typography>
                )}
                {matched?.length > 0 && (
                    <List disablePadding>
                        {matched.map((item) => (
                            <ListItemButton
                                key={item.id}
                                component={RouterLink}
                                to={'/matches/' + item.conversation_id}
                                selected={String(item.conversation_id) === id}
                                sx={{ borderRadius: 2 }}
                            >
                                <ListItemText primary={item.title} secondary={'with ' + other(item)} />
                            </ListItemButton>
                        ))}
                    </List>
                )}
            </Panel>
            {id && <Conversation key={id} id={id} />}
        </Page>
    );
}
