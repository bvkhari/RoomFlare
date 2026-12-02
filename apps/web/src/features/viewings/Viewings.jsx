import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';
import { currentUser } from '../accounts/session.js';
import SafetyNote from '../../shared/SafetyNote.jsx';
import Page from '../../shared/Page.jsx';
import Panel from '../../shared/Panel.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';

export default function Viewings() {
    const [revision, reload] = useState(0);
    const { data, error } = useLoad('/viewings', revision);
    const action = useAction();
    async function confirm(id) {
        await api('/viewings/' + id + '/confirm', { method: 'POST' });
        reload(revision + 1);
    }
    return (
        <Page>
            <Typography variant="h1">Viewings</Typography>
            <SafetyNote />
            <ErrorNote error={error || action.error} />
            {data?.length === 0 && <Alert severity="info">No viewing requests yet.</Alert>}
            {data?.map((item) => (
                <Panel key={item.id}>
                    <Typography variant="h2">
                        <Link component={RouterLink} to={'/listing/' + item.listing_id} color="inherit">
                            {item.title}
                        </Link>
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                        <Typography>
                            {item.seeker} visits {item.poster} · {new Date(item.scheduled_at).toLocaleString()}
                        </Typography>
                        <Chip
                            label={item.status}
                            color={item.status === 'confirmed' ? 'success' : 'default'}
                            variant="outlined"
                        />
                    </Stack>
                    {currentUser()?.id === item.owner_id && item.status === 'requested' && (
                        <div>
                            <Button
                                variant="contained"
                                onClick={() => action.act(() => confirm(item.id))}
                                disabled={action.busy}
                            >
                                Confirm viewing
                            </Button>
                        </div>
                    )}
                </Panel>
            ))}
        </Page>
    );
}
