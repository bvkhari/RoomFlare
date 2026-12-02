import React from 'react';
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
import RoomDetails from './features/listings/RoomDetails.jsx';
import Account from './features/accounts/Account.jsx';
import Manage from './features/listings/Manage.jsx';
import Saved from './features/shortlists/Saved.jsx';
import Matches from './features/matches/Matches.jsx';
import Viewings from './features/viewings/Viewings.jsx';
import MyFlare from './features/flares/MyFlare.jsx';
import Reports from './features/safety/Reports.jsx';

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
