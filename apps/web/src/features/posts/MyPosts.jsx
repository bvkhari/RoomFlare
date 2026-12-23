import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';
import { currentUser } from '../accounts/session.js';
import { wantsToBe } from '../people/PersonHeading.jsx';
import Page from '../../shared/Page.jsx';
import Panel from '../../shared/Panel.jsx';
import Row from '../../shared/Row.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';
import SignInFirst from '../../shared/SignInFirst.jsx';

function Status({ post }) {
    return (
        <>
            {post.hidden ? (
                <Chip color="error" label="Hidden by a moderator" />
            ) : post.filled ? (
                <Chip label="Taken" />
            ) : post.published ? (
                <Chip color="success" variant="outlined" label="Everyone can see it" />
            ) : (
                <Chip variant="outlined" label="Not shown" />
            )}
            {post.open_reports > 0 && <Chip color="error" variant="outlined" label="Reported" />}
        </>
    );
}
const seen = (post) => post.published && !post.filled && !post.hidden;

function Post({ post, to, title, children }) {
    return (
        <Row>
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
                {seen(post) ? (
                    <Link component={RouterLink} to={to} sx={{ fontWeight: 700 }}>
                        {title}
                    </Link>
                ) : (
                    <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
                )}
                <Status post={post} />
            </Stack>
            <Stack direction="row" spacing={1}>
                {children}
            </Stack>
        </Row>
    );
}

export default function MyPosts() {
    if (currentUser()?.role !== 'member') return <SignInFirst>to see your posts.</SignInFirst>;
    return <Mine />;
}

function Mine() {
    const [revision, reload] = useState(0);
    const rooms = useLoad('/listings/manage', revision);
    const { data: me, error, loading } = useLoad('/people/mine', revision);
    const action = useAction();
    async function change(path, method, body) {
        await api(path, { method, body });
        reload(revision + 1);
    }
    const button = { variant: 'outlined', color: 'secondary', size: 'small' };
    return (
        <Page>
            <Typography variant="h1">My posts</Typography>
            <ErrorNote error={rooms.error || error || action.error} />
            <Panel>
                <Row>
                    <Typography variant="h2">My rooms</Typography>
                    <Button component={RouterLink} to="/post/room" variant="contained">
                        Post a room
                    </Button>
                </Row>
                {rooms.data?.length === 0 && <Typography color="text.secondary">You have not posted a room yet.</Typography>}
                {rooms.data?.map((room) => (
                    <React.Fragment key={room.id}>
                        <Divider />
                        <Post post={room} to={'/listing/' + room.id} title={room.title + ' · RM ' + room.rent}>
                            <Button {...button} component={RouterLink} to={'/post/room/' + room.id}>
                                Edit
                            </Button>
                            <Button
                                {...button}
                                disabled={action.busy}
                                onClick={() =>
                                    action.act(() =>
                                        change('/listings/manage/' + room.id + '/filled', 'POST', { filled: !room.filled }),
                                    )
                                }
                            >
                                {room.filled ? 'Open again' : 'Mark as taken'}
                            </Button>
                        </Post>
                    </React.Fragment>
                ))}
            </Panel>
            <Panel>
                <Row>
                    <Typography variant="h2">About me</Typography>
                    {!loading && !me && (
                        <Button component={RouterLink} to="/post/me" variant="contained">
                            Post about yourself
                        </Button>
                    )}
                </Row>
                {!loading && !me && !error && (
                    <Typography color="text.secondary">
                        Post about yourself if you want to be someone's roommate or tenant.
                    </Typography>
                )}
                {me && (
                    <Post post={me} to={'/people/' + me.id} title={wantsToBe(me).join(' or ') + ' · up to RM ' + me.max_rent}>
                        <Button {...button} component={RouterLink} to="/post/me">
                            Edit
                        </Button>
                        <Button
                            {...button}
                            disabled={action.busy}
                            onClick={() => action.act(() => change('/people/mine', 'PUT', { ...me, published: !me.published }))}
                        >
                            {me.published ? 'Hide my post' : 'Show my post'}
                        </Button>
                    </Post>
                )}
            </Panel>
        </Page>
    );
}
