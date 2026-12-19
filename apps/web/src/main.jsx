import React, { lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link as RouterLink } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { theme } from './shared/theme.js';
import Page from './shared/Page.jsx';
import Panel from './shared/Panel.jsx';
import Explore from './features/listings/Explore.jsx';
import Layout from './shared/Layout.jsx';
import './style.css';

// Other screens load only when someone opens them, so the first page opens faster.
const RoomDetails = lazy(() => import('./features/listings/RoomDetails.jsx'));
const Account = lazy(() => import('./features/accounts/Account.jsx'));
const Manage = lazy(() => import('./features/listings/Manage.jsx'));
const Saved = lazy(() => import('./features/shortlists/Saved.jsx'));
const Matches = lazy(() => import('./features/matches/Matches.jsx'));
const Viewings = lazy(() => import('./features/viewings/Viewings.jsx'));
const MyFlare = lazy(() => import('./features/flares/MyFlare.jsx'));
const Reports = lazy(() => import('./features/safety/Reports.jsx'));

function App() {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <BrowserRouter>
            <Routes>
                <Route element={<Layout />}>
                    <Route path="/" element={<Explore />} />
                    <Route
                        path="*"
                        element={
                            <Page>
                                <Panel>
                                    <Typography variant="h1">Page not found</Typography>
                                    <div>
                                        <Button component={RouterLink} to="/" variant="contained">
                                            Explore rooms
                                        </Button>
                                    </div>
                                </Panel>
                            </Page>
                        }
                    />
                    <Route path="/listing/:id" element={<RoomDetails />} />
                    <Route path="/account" element={<Account />} />
                    <Route path="/flare" element={<MyFlare />} />
                    <Route path="/manage" element={<Manage />} />
                    <Route path="/saved" element={<Saved />} />
                    <Route path="/matches/:id?" element={<Matches />} />
                    <Route path="/viewings" element={<Viewings />} />
                    <Route path="/reports" element={<Reports />} />
                </Route>
            </Routes>
            </BrowserRouter>
        </ThemeProvider>
    );
}
createRoot(document.getElementById('root')).render(<App />);
