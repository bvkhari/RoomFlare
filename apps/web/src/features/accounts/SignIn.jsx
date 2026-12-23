import React, { useState } from 'react';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { startSession } from './session.js';
import { useAction } from '../../shared/useAction.js';
import ErrorNote from '../../shared/ErrorNote.jsx';

export default function SignIn() {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const action = useAction();
    return (
        <Stack
            component="form"
            spacing={2}
            onSubmit={(event) => {
                event.preventDefault();
                action.act(() => startSession(login, password));
            }}
        >
            <TextField
                label="Email or username"
                required
                autoComplete="username"
                slotProps={{ htmlInput: { autoCapitalize: 'none', spellCheck: false } }}
                value={login}
                onChange={(event) => setLogin(event.target.value)}
            />
            <TextField
                label="Password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
            />
            <ErrorNote error={action.error} />
            <Button type="submit" variant="contained" disabled={action.busy}>
                Sign in
            </Button>
        </Stack>
    );
}
