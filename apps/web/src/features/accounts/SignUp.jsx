import React, { useState } from 'react';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { api } from '../../shared/api.js';
import { useAction } from '../../shared/useAction.js';
import ErrorNote from '../../shared/ErrorNote.jsx';
import { cleanSignUp, signUpProblems, signUpRules } from '../../../../api/src/features/accounts/rules.js';
import { startSession } from './session.js';

const empty = { name: '', email: '', gender: '', password: '', again: '' };

export default function SignUp() {
    const [form, setForm] = useState(empty);
    const [problems, setProblems] = useState({});
    const action = useAction();

    function field(key, hint = ' ') {
        return {
            value: form[key],
            required: true,
            error: Boolean(problems[key]),
            helperText: problems[key] || hint,
            onChange: (event) => {
                // Browsers can fill in several fields at once, so always build on the newest values.
                const { value } = event.target;
                setForm((now) => ({ ...now, [key]: value }));
                setProblems((now) => ({ ...now, [key]: undefined }));
            },
        };
    }
    async function save() {
        const details = cleanSignUp(form);
        const found = signUpProblems(details);
        if (form.again !== form.password) found.again = 'The two passwords are not the same.';
        setProblems(found);
        if (Object.keys(found).length) return;
        try {
            await api('/accounts/sign-up', { method: 'POST', body: details });
        } catch (error) {
            // The server checks the same rules again and can mark a field too.
            if (!error.problems) throw error;
            return setProblems(error.problems);
        }
        await startSession(details.email, details.password);
    }
    return (
        <Stack
            component="form"
            noValidate
            spacing={1}
            onSubmit={(event) => {
                event.preventDefault();
                action.act(save);
            }}
        >
            <Typography color="text.secondary" sx={{ pb: 1 }}>
                Anyone can join, to find a room, a roommate or a tenant. Any email works.
            </Typography>
            <TextField label="Full name" autoComplete="name" {...field('name', 'Letters only.')} />
            <TextField label="Email" type="email" autoComplete="email" {...field('email')} />
            <TextField
                select
                label="Gender"
                {...field('gender', 'Shown with your first name if you post about yourself.')}
            >
                <MenuItem value="female">Female</MenuItem>
                <MenuItem value="male">Male</MenuItem>
            </TextField>
            <TextField
                label="Password"
                type="password"
                autoComplete="new-password"
                {...field('password', signUpRules.password.message)}
            />
            <TextField
                label="Type the password again"
                type="password"
                autoComplete="new-password"
                {...field('again')}
            />
            <ErrorNote error={action.error} />
            <Button type="submit" variant="contained" disabled={action.busy}>
                Create account
            </Button>
        </Stack>
    );
}
