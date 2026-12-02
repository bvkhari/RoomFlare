import React, { useState } from 'react';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { BadgeCheck } from 'lucide-react';
import { authClient, currentUser } from './session.js';
import { api } from '../../shared/api.js';
import Page from '../../shared/Page.jsx';
import Panel from '../../shared/Panel.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';
import { demoAccounts, demoEmail, demoPassword } from '../../../../../scripts/demo-accounts.js';

export default function Account() {
    const user = currentUser();
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    async function choose(account) {
        setBusy(true);
        try {
            const client = await authClient();
            const { error } = await client.auth.signInWithPassword({
                email: demoEmail(account.alias),
                password: demoPassword,
            });
            if (error) throw error;
            const profile = await api('/accounts/me');
            sessionStorage.setItem('roomflare-profile', JSON.stringify(profile));
            window.location.assign('/');
        } catch (error) {
            setError(error.message);
            setBusy(false);
        }
    }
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
                <Typography variant="h1">Demo accounts</Typography>
                <Typography>
                    {user
                        ? 'Signed in as ' + user.name + '. Switch accounts to continue the walkthrough.'
                        : 'Choose a made-up student account for the walkthrough.'}
                </Typography>
                {user?.university_email && (
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                        <Typography>{user.university_email}</Typography>
                        <Chip color="success" variant="outlined" icon={<BadgeCheck size={14} />} label="University email confirmed" />
                    </Stack>
                )}
                <Typography variant="body2" color="text.secondary">
                    In the real plan, students sign up with their UNIMAS email and type in a
                    6-digit code sent to that inbox. This demo skips that step and uses ready-made
                    accounts.
                </Typography>
                <Stack direction="row" spacing={1.25} useFlexGap sx={{ flexWrap: 'wrap' }}>
                    {demoAccounts.map((account) => (
                        <Button
                            variant="outlined"
                            color="secondary"
                            disabled={busy}
                            key={account.alias}
                            onClick={() => choose(account)}
                        >
                            {account.name} · {account.note}
                        </Button>
                    ))}
                </Stack>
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
