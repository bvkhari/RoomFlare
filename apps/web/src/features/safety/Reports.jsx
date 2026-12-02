import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';
import Page from '../../shared/Page.jsx';
import Panel from '../../shared/Panel.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';

export default function Reports() {
    const [revision, reload] = useState(0);
    const { data, error } = useLoad('/safety/reports', revision);
    const action = useAction();
    async function decide(id, decision) {
        await api('/safety/reports/' + id + '/' + decision, { method: 'POST' });
        reload(revision + 1);
    }
    return (
        <Page>
            <Typography variant="h1">Reports</Typography>
            <Panel>
                <Typography>
                    Students report posts that look wrong or unsafe. Hide a post to take it off
                    RoomFlare, or dismiss the report if the post is fine. Moderators do not read
                    private chats.
                </Typography>
                <ErrorNote error={error || action.error} />
                {data?.length === 0 && <Alert severity="success">No open reports.</Alert>}
                {data?.map((item) => (
                    <React.Fragment key={item.id}>
                        <Divider />
                        <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={1.5}
                            sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
                        >
                            <Typography>
                                {item.hidden ? (
                                    item.title
                                ) : (
                                    <Link component={RouterLink} to={'/listing/' + item.listing_id}>
                                        {item.title}
                                    </Link>
                                )}{' '}
                                by {item.poster} · “{item.reason}” · reported by {item.reporter}
                            </Typography>
                            <Stack direction="row" spacing={1}>
                                <Button
                                    variant="contained"
                                    disabled={action.busy}
                                    onClick={() => action.act(() => decide(item.id, 'hide'))}
                                >
                                    Hide post
                                </Button>
                                <Button
                                    variant="outlined"
                                    color="secondary"
                                    disabled={action.busy}
                                    onClick={() => action.act(() => decide(item.id, 'dismiss'))}
                                >
                                    Dismiss
                                </Button>
                            </Stack>
                        </Stack>
                    </React.Fragment>
                ))}
            </Panel>
        </Page>
    );
}
