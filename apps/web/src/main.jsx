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
import Rooms from './features/listings/Rooms.jsx';
import Layout from './shared/Layout.jsx';
import './style.css';

// Other screens load only when someone opens them, so the first page opens faster.
const RoomDetails = lazy(() => import('./features/listings/RoomDetails.jsx'));
const PostRoom = lazy(() => import('./features/listings/PostRoom.jsx'));
const People = lazy(() => import('./features/people/People.jsx'));
const PersonDetails = lazy(() => import('./features/people/PersonDetails.jsx'));
const PostPerson = lazy(() => import('./features/people/PostPerson.jsx'));
const MyPosts = lazy(() => import('./features/posts/MyPosts.jsx'));
const Chats = lazy(() => import('./features/chats/Chats.jsx'));
const Account = lazy(() => import('./features/accounts/Account.jsx'));
const Saved = lazy(() => import('./features/shortlists/Saved.jsx'));
const Viewings = lazy(() => import('./features/viewings/Viewings.jsx'));
const Users = lazy(() => import('./features/admin/Users.jsx'));
const Reports = lazy(() => import('./features/safety/Reports.jsx'));

function App() {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <BrowserRouter>
            <Routes>
                <Route element={<Layout />}>
                    <Route path="/" element={<Rooms />} />
                    <Route
                        path="*"
                        element={
                            <Page>
                                <Panel>
                                    <Typography variant="h1">Page not found</Typography>
                                    <div>
                                        <Button component={RouterLink} to="/" variant="contained">
                                            See all rooms
                                        </Button>
                                    </div>
                                </Panel>
                            </Page>
                        }
                    />
                    <Route path="/listing/:id" element={<RoomDetails />} />
                    <Route path="/people" element={<People />} />
                    <Route path="/people/:id" element={<PersonDetails />} />
                    <Route path="/post/room/:id?" element={<PostRoom />} />
                    <Route path="/post/me" element={<PostPerson />} />
                    <Route path="/posts" element={<MyPosts />} />
                    <Route path="/account" element={<Account />} />
                    <Route path="/saved" element={<Saved />} />
                    <Route path="/chats/:id?" element={<Chats />} />
                    <Route path="/viewings" element={<Viewings />} />
                    <Route path="/reports" element={<Reports />} />
                    <Route path="/users" element={<Users />} />
                </Route>
            </Routes>
            </BrowserRouter>
        </ThemeProvider>
    );
}
createRoot(document.getElementById('root')).render(<App />);
