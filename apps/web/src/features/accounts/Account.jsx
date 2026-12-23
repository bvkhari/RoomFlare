import React, { useState } from 'react';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { BadgeCheck } from 'lucide-react';
import { authClient, currentUser } from './session.js';
import Page from '../../shared/Page.jsx';
import Panel from '../../shared/Panel.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';

export default function Account() {
    const user = currentUser();
    const [error, setError] = useState('');
    async function signOut() {
        try {
            const client = await authClient();
            const { error } = await client.auth.signOut({ scope: 'local' });
            if (error) throw error;
            sessionStorage.removeItem('roomflare-profile');
            window.location.assign('/');
        } catch (error) {
            setError(error.message);
        }
    }
    return (
        <Page>
            <Panel>
                <Typography variant="h1">Account</Typography>
                <Typography>
                    {user
                        ? 'Signed in as ' + user.name + '.'
                        : 'Student sign-up is not open yet. You can still browse posts without an account.'}
                </Typography>
                {user?.university_email && (
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                        <Typography>{user.university_email}</Typography>
                        <Chip color="success" variant="outlined" icon={<BadgeCheck size={14} />} label="University email confirmed" />
                    </Stack>
                )}
                {user && (
                    <div>
                        <Button color="primary" onClick={signOut}>
                            Sign out
                        </Button>
                    </div>
                )}
                <ErrorNote error={error} />
            </Panel>
        </Page>
    );
}
