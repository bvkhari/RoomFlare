import React from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { api } from '../../shared/api.js';
import { useAction } from '../../shared/useAction.js';
import { currentUser } from '../accounts/session.js';
import Panel from '../../shared/Panel.jsx';
import Row from '../../shared/Row.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';

// The sender's own public posts, to help decide.
function SenderPosts({ item }) {
    const posts = item.sender_rooms.map((room) => ['/listing/' + room.id, room.title]);
    if (item.sender_person_id) posts.unshift(['/people/' + item.sender_person_id, 'About ' + item.sender]);
    if (!posts.length)
        return (
            <Typography variant="body2" color="text.secondary">
                {item.sender} has no posts yet.
            </Typography>
        );
    return (
        <Stack direction="row" spacing={2} useFlexGap sx={{ flexWrap: 'wrap' }}>
            {posts.map(([to, text]) => (
                <Link key={to} component={RouterLink} to={to} variant="body2">
                    {text}
                </Link>
            ))}
        </Stack>
    );
}

export default function Requests({ requests, onAnswer }) {
    const action = useAction();
    const navigate = useNavigate();
    const me = currentUser();
    const waiting = requests.filter((item) => item.status === 'waiting');
    const toMe = waiting.filter((item) => item.owner_id === me.id);
    const fromMe = waiting.filter((item) => item.sender_id === me.id);
    async function answer(item, choice) {
        const result = await api('/requests/' + item.id + '/' + choice, { method: 'POST' });
        onAnswer();
        if (result.conversation_id) navigate('/chats/' + result.conversation_id);
    }
    return (
        <Panel>
            <Typography variant="h2">People who want you</Typography>
            {toMe.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                    Nobody is waiting for your answer.
                </Typography>
            )}
            {toMe.map((item) => (
                <Row key={item.id}>
                    <Stack spacing={0.5}>
                        <Typography>
                            <strong>{item.sender}</strong> wants you as a <strong>{item.wants}</strong>
                        </Typography>
                        <SenderPosts item={item} />
                    </Stack>
                    <Stack direction="row" spacing={1}>
                        <Button variant="contained" disabled={action.busy} onClick={() => action.act(() => answer(item, 'accept'))}>
                            Yes, open a chat
                        </Button>
                        <Button
                            variant="outlined"
                            color="secondary"
                            disabled={action.busy}
                            onClick={() => action.act(() => answer(item, 'decline'))}
                        >
                            No
                        </Button>
                    </Stack>
                </Row>
            ))}
            <ErrorNote error={action.error} />
            {fromMe.length > 0 && <Typography variant="h3">Waiting for their answer</Typography>}
            {fromMe.map((item) => (
                <Typography key={item.id}>
                    You want{' '}
                    <Link component={RouterLink} to={'/people/' + item.person_id}>
                        {item.owner}
                    </Link>{' '}
                    as a {item.wants}
                </Typography>
            ))}
        </Panel>
    );
}
