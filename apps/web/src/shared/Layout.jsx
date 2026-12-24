import React, { Suspense } from 'react';
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Badge from '@mui/material/Badge';
import Toolbar from '@mui/material/Toolbar';
import Container from '@mui/material/Container';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ChevronDown, House, MessageCircle, Plus, Users } from 'lucide-react';

import { currentUser } from '../features/accounts/session.js';
import { useLoad } from './useLoad.js';
import LinkMenu from './LinkMenu.jsx';
import ThemeSwitch from './ThemeSwitch.jsx';

// On a phone the pictures are left out to save room, unless "keepIcon" is set.
function NavButton({ to, icon, keepIcon, children }) {
    return (
        <Button
            component={RouterLink}
            to={to}
            color="secondary"
            startIcon={icon}
            size="small"
            sx={{ minWidth: 0, '& .MuiButton-startIcon': { display: { xs: keepIcon ? 'inherit' : 'none', sm: 'inherit' } } }}
        >
            {children}
        </Button>
    );
}

// Shows how many people are waiting for a yes or no.
function ChatsButton() {
    const { pathname } = useLocation();
    const { data } = useLoad('/requests', pathname);
    const me = currentUser();
    const waiting = data?.filter((item) => item.owner_id === me.id && item.status === 'waiting').length;
    return (
        <NavButton
            to="/chats"
            keepIcon
            icon={
                <Badge badgeContent={waiting} color="primary">
                    <MessageCircle size={17} />
                </Badge>
            }
        >
            Chats
        </NavButton>
    );
}

export default function Layout() {
    const user = currentUser();
    const member = user?.role === 'member';
    const admin = user?.role === 'admin';
    return (
        <>
            <AppBar position="static" color="inherit" elevation={0} sx={(theme) => ({ borderBottom: 1, borderColor: 'divider', bgcolor: '#fffefa', ...theme.applyStyles('dark', { bgcolor: '#1f1b18' }) })}>
                <Container maxWidth="xl">
                    <Toolbar disableGutters sx={{ minHeight: 74, flexWrap: 'wrap', gap: 1, py: 1 }}>
                        <Box component={RouterLink} to="/" className="brand" sx={{ flexGrow: 1 }}>
                            <span className="brand-icon">
                                <House size={21} strokeWidth={2.5} />
                            </span>
                            Room<span>Flare</span>
                        </Box>
                        <Box component="nav" aria-label="Main navigation" sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.5 }}>
                            <NavButton to="/" icon={<House size={17} />}>
                                Rooms
                            </NavButton>
                            <NavButton to="/people" icon={<Users size={17} />}>
                                People
                            </NavButton>
                            {member && <ChatsButton />}
                            {admin && <NavButton to="/reports">Reports</NavButton>}
                            {admin && <NavButton to="/users">Users</NavButton>}
                            <ThemeSwitch />
                            {!admin && (
                                <LinkMenu
                                    label="Post"
                                    variant="contained"
                                    startIcon={<Plus size={17} />}
                                    links={[
                                        ['/post/room', 'Post a room'],
                                        ['/post/me', 'Post about yourself'],
                                    ]}
                                />
                            )}
                            {member ? (
                                <LinkMenu
                                    label={user.name.split(' ')[0]}
                                    variant="outlined"
                                    color="secondary"
                                    endIcon={<ChevronDown size={16} />}
                                    links={[
                                        ['/posts', 'My posts'],
                                        ['/saved', 'Saved rooms'],
                                        ['/viewings', 'Viewings'],
                                        ['/account', 'Account'],
                                    ]}
                                />
                            ) : (
                                <Button component={RouterLink} to="/account" variant="outlined" color="secondary">
                                    {user?.name.split(' ')[0] || 'Sign in'}
                                </Button>
                            )}
                        </Box>
                    </Toolbar>
                </Container>
            </AppBar>
            <Suspense fallback={null}>
                <Outlet />
            </Suspense>
            <Container component="footer" maxWidth="xl" sx={{ borderTop: 1, borderColor: 'divider', py: 3 }}>
                <Typography variant="body2" color="text.secondary">
                    RoomFlare · Desa Ilmu, Kota Samarahan, Sarawak · A class demo. RoomFlare never holds deposits.
                </Typography>
            </Container>
        </>
    );
}
