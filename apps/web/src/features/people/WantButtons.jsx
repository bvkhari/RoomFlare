import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { KeyRound, Users } from 'lucide-react';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';
import ErrorNote from '../../shared/ErrorNote.jsx';
import { currentUser } from '../accounts/session.js';

// Tell someone what you want. They say yes or no, and a chat opens after a yes.
export default function WantButtons({ person }) {
    const [revision, reload] = useState(0);
    const { data, error } = useLoad('/requests', revision);
    const action = useAction();
    const sent = data?.find((item) => item.person_id === person.id && item.sender_id === currentUser().id);
    if (sent?.status === 'accepted')
        return (
            <Button component={RouterLink} to={'/chats/' + sent.conversation_id} variant="contained">
                {person.name} said yes. Open the chat.
            </Button>
        );
    if (sent?.status === 'declined') return <Alert severity="info">{person.name} said no this time.</Alert>;
    async function send(wants) {
        await api('/requests', { method: 'POST', body: { personId: person.id, wants } });
        reload(revision + 1);
    }
    const button = (wants, Icon) =>
        person['as_' + wants] && (
            <Button
                variant="contained"
                size="large"
                startIcon={<Icon size={18} />}
                disabled={!data || action.busy || sent?.wants === wants}
                onClick={() => action.act(() => send(wants))}
            >
                I want you as a {wants}
            </Button>
        );
    return (
        <Stack spacing={1.25}>
            {button('roommate', Users)}
            {button('tenant', KeyRound)}
            {sent && (
                <Alert severity="success">
                    You asked {person.name} to be your {sent.wants}. A chat opens if they say yes.
                </Alert>
            )}
            <ErrorNote error={error || action.error} />
        </Stack>
    );
}
