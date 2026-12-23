import React, { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { MessageCircle } from 'lucide-react';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';
import ErrorNote from '../../shared/ErrorNote.jsx';
import { currentUser } from '../accounts/session.js';

// Write to the owner straight away. The first message opens the chat.
export default function MessageOwner({ room }) {
    const { data, error } = useLoad('/messaging');
    const [message, setMessage] = useState('Hi, is this room still free?');
    const navigate = useNavigate();
    const action = useAction();
    const chat = data?.find((item) => item.listing_id === room.id && item.tenant_id === currentUser().id);
    if (chat)
        return (
            <Button component={RouterLink} to={'/chats/' + chat.id} variant="contained" startIcon={<MessageCircle size={17} />}>
                Open your chat with {room.poster}
            </Button>
        );
    async function send() {
        const sent = await api('/messaging/rooms/' + room.id, { method: 'POST', body: { message } });
        navigate('/chats/' + sent.conversation_id);
    }
    return (
        <Stack
            component="form"
            spacing={1.25}
            onSubmit={(event) => {
                event.preventDefault();
                action.act(send);
            }}
        >
            <TextField
                label={'Message to ' + room.poster}
                required
                multiline
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                slotProps={{ htmlInput: { maxLength: 1500 } }}
            />
            <Button type="submit" variant="contained" disabled={!data || action.busy} startIcon={<MessageCircle size={17} />}>
                Message the owner
            </Button>
            <ErrorNote error={error || action.error} />
        </Stack>
    );
}
