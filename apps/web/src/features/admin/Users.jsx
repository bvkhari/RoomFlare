import React, { useState } from 'react';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';
import { currentUser } from '../accounts/session.js';
import Page from '../../shared/Page.jsx';
import Panel from '../../shared/Panel.jsx';
import Row from '../../shared/Row.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';
import SignInFirst from '../../shared/SignInFirst.jsx';
import BanUser from './BanUser.jsx';

export default function Users() {
    if (currentUser()?.role !== 'admin') return <SignInFirst>as an admin to see the users.</SignInFirst>;
    return <UserList />;
}

function UserList() {
    const [revision, reload] = useState(0);
    const { data, error } = useLoad('/admin/users', revision);
    const action = useAction();
    const refresh = () => reload(revision + 1);
    async function removeBan(id) {
        await api('/admin/bans/' + id, { method: 'DELETE' });
        refresh();
    }
    return (
        <Page>
            <Typography variant="h1">Users</Typography>
            <Panel>
                <Typography>
                    A banned person cannot use their account, and nobody can see their posts.
                </Typography>
                <ErrorNote error={error || action.error} />
                {data?.map((user) => (
                    <React.Fragment key={user.id}>
                        <Divider />
                        <Row>
                            <div>
                                <Typography sx={{ fontWeight: 700 }}>
                                    {user.name} {user.banned && <Chip size="small" color="error" label="Banned" />}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
                                    {user.email} · {user.posts} {user.posts === 1 ? 'post' : 'posts'}
                                </Typography>
                            </div>
                            <div>
                                {user.banned ? (
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        color="secondary"
                                        disabled={action.busy}
                                        onClick={() => action.act(() => removeBan(user.id))}
                                    >
                                        Remove ban
                                    </Button>
                                ) : (
                                    <BanUser size="small" id={user.id} name={user.name} onBanned={refresh} />
                                )}
                            </div>
                        </Row>
                    </React.Fragment>
                ))}
            </Panel>
        </Page>
    );
}
