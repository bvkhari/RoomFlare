import React, { Suspense } from 'react';
import { Link as RouterLink, Outlet } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Container from '@mui/material/Container';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Compass, House, Flame } from 'lucide-react';

import { currentUser } from '../features/accounts/session.js';
import ThemeSwitch from './ThemeSwitch.jsx';

function NavButton({ to, icon, children }) {
    return (
        <Button component={RouterLink} to={to} color="secondary" startIcon={icon} size="small">
            {children}
        </Button>
    );
}

export default function Layout() {
    const user = currentUser();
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
                            <NavButton to="/" icon={<Compass size={17} />}>
                                Explore
                            </NavButton>
                            {user?.role === 'student' && (
                                <>
                                    <NavButton to="/flare" icon={<Flame size={17} />}>
                                        My Room Flare
                                    </NavButton>
                                    <NavButton to="/manage">My posts</NavButton>
                                    <NavButton to="/matches">Matches</NavButton>
                                    <NavButton to="/viewings">Viewings</NavButton>
                                    <NavButton to="/saved">Saved</NavButton>
                                </>
                            )}
                            {user?.role === 'moderator' && <NavButton to="/reports">Reports</NavButton>}
                            <ThemeSwitch />
                            <Button component={RouterLink} to="/account" variant="outlined" color="secondary" sx={{ ml: 1 }}>
                                {user?.name || 'Demo sign in'}
                            </Button>
                        </Box>
                    </Toolbar>
                </Container>
            </AppBar>
            <Suspense fallback={null}>
                <Outlet />
            </Suspense>
            <Container component="footer" maxWidth="xl" sx={{ borderTop: 1, borderColor: 'divider', py: 3 }}>
                <Typography variant="body2" color="text.secondary">
                    RoomFlare · Desa Ilmu, Kota Samarahan, Sarawak · A class demo with made-up
                    students and rooms. RoomFlare never holds deposits.
                </Typography>
            </Container>
        </>
    );
}
