import React, { useState } from 'react';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { Bookmark } from 'lucide-react';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';
import ErrorNote from '../../shared/ErrorNote.jsx';

export default function SaveRoom({ id }) {
    const [revision, reload] = useState(0);
    const { data, error } = useLoad('/shortlists', revision);
    const action = useAction();
    const saved = data?.some((room) => room.id === id);
    async function toggle() {
        await api('/shortlists/' + id, { method: saved ? 'DELETE' : 'PUT' });
        reload(revision + 1);
    }
    return (
        <Stack spacing={1}>
            <Button
                variant="outlined"
                color="secondary"
                startIcon={<Bookmark size={16} />}
                disabled={!data || action.busy}
                onClick={() => action.act(toggle)}
            >
                {saved ? 'Remove from saved' : 'Save room'}
            </Button>
            <ErrorNote error={error || action.error} />
        </Stack>
    );
}
