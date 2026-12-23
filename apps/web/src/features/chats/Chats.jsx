import React, { useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import { useLoad } from '../../shared/useLoad.js';
import { currentUser } from '../accounts/session.js';
import Page from '../../shared/Page.jsx';
import Panel from '../../shared/Panel.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';
import SignInFirst from '../../shared/SignInFirst.jsx';
import Conversation from './Conversation.jsx';
import Requests from './Requests.jsx';
import { chatTitle, otherName } from './chatTitle.js';

export default function Chats() {
    if (currentUser()?.role !== 'member') return <SignInFirst>to see your chats.</SignInFirst>;
    return <MyChats />;
}

function MyChats() {
    const { id } = useParams();
    const [revision, reload] = useState(0);
    const requests = useLoad('/requests', revision);
    const { data, error } = useLoad('/messaging', revision);
    const me = currentUser();
    return (
        <Page>
            <Typography variant="h1">Chats</Typography>
            <ErrorNote error={error || requests.error} />
            {id && <Conversation key={id} id={id} />}
            {requests.data && <Requests requests={requests.data} onAnswer={() => reload(revision + 1)} />}
            <Panel>
                <Typography variant="h2">All chats</Typography>
                {data?.length === 0 && (
                    <Typography variant="body2" color="text.secondary">
                        Message the owner of a room, or say yes to someone, and your chat shows here.
                    </Typography>
                )}
                {data?.length > 0 && (
                    <List disablePadding>
                        {data.map((chat) => (
                            <ListItemButton
                                key={chat.id}
                                component={RouterLink}
                                to={'/chats/' + chat.id}
                                selected={String(chat.id) === id}
                                sx={{ borderRadius: 2 }}
                            >
                                <ListItemText primary={otherName(chat, me)} secondary={chatTitle(chat, me)} />
                            </ListItemButton>
                        ))}
                    </List>
                )}
            </Panel>
        </Page>
    );
}
