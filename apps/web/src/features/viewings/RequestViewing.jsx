import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { api } from '../../shared/api.js';
import { useAction } from '../../shared/useAction.js';
import Panel from '../../shared/Panel.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';

export default function RequestViewing({ id }) {
    const [time, setTime] = useState('');
    const navigate = useNavigate();
    const action = useAction();
    async function request() {
        await api('/viewings', {
            method: 'POST',
            body: { listingId: id, time: new Date(time).toISOString() },
        });
        navigate('/viewings');
    }
    return (
        <Panel
            component="form"
            onSubmit={(e) => {
                e.preventDefault();
                action.act(request);
            }}
        >
            <Typography variant="h2">Arrange a viewing</Typography>
            <Typography variant="body2" color="text.secondary">
                You can ask for a viewing once you and the poster have matched.
            </Typography>
            <TextField
                label="Preferred date and time (your local time)"
                type="datetime-local"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
                sx={{ maxWidth: 360 }}
            />
            <div>
                <Button type="submit" variant="outlined" color="secondary" disabled={action.busy}>
                    Request viewing
                </Button>
            </div>
            <ErrorNote error={action.error} />
        </Panel>
    );
}
