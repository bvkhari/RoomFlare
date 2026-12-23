import React, { useState } from 'react';
import Button from '@mui/material/Button';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { currentUser, endSession } from './session.js';
import { useAction } from '../../shared/useAction.js';
import Page from '../../shared/Page.jsx';
import Panel from '../../shared/Panel.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';
import SignIn from './SignIn.jsx';
import SignUp from './SignUp.jsx';

export default function Account() {
    const user = currentUser();
    const [tab, setTab] = useState('sign-in');
    const action = useAction();
    if (user)
        return (
            <Page>
                <Panel>
                    <Typography variant="h1">Account</Typography>
                    <Typography>Signed in as {user.name}.</Typography>
                    <div>
                        <Button variant="outlined" disabled={action.busy} onClick={() => action.act(endSession)}>
                            Sign out
                        </Button>
                    </div>
                    <ErrorNote error={action.error} />
                </Panel>
            </Page>
        );
    return (
        <Page>
            <Panel sx={{ maxWidth: 520, mx: 'auto' }}>
                <Typography variant="h1">{tab === 'sign-in' ? 'Welcome back' : 'Join RoomFlare'}</Typography>
                <Tabs value={tab} onChange={(event, value) => setTab(value)} aria-label="Sign in or sign up">
                    <Tab value="sign-in" label="Sign in" />
                    <Tab value="sign-up" label="Sign up" />
                </Tabs>
                {tab === 'sign-in' ? <SignIn /> : <SignUp />}
            </Panel>
        </Page>
    );
}
