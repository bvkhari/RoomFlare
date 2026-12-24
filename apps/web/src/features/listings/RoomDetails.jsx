import React from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { ArrowLeft, MapPin, Footprints, CalendarDays, Users } from 'lucide-react';
import { useLoad } from '../../shared/useLoad.js';
import { kindLabels, genderLabels, showDate } from '../../shared/labels.js';
import SafetyNote from '../../shared/SafetyNote.jsx';
import Page from '../../shared/Page.jsx';
import Panel from '../../shared/Panel.jsx';
import Fact from '../../shared/Fact.jsx';
import Chips from '../../shared/Chips.jsx';
import { signInLink } from '../../shared/SignInFirst.jsx';
import RequestViewing from '../viewings/RequestViewing.jsx';
import SaveRoom from '../shortlists/SaveRoom.jsx';
import ReportPost from '../safety/ReportPost.jsx';
import AdminTools from '../admin/AdminTools.jsx';
import { currentUser } from '../accounts/session.js';
import Gallery from './Gallery.jsx';
import MessageOwner from './MessageOwner.jsx';
import { roomPhotos } from './roomPhotos.js';

export default function RoomDetails() {
    const { id } = useParams();
    const { data: room, error } = useLoad('/listings/' + id);
    const user = currentUser();
    const back = (
        <Button component={RouterLink} to="/" color="secondary" startIcon={<ArrowLeft size={16} />} sx={{ mb: 2 }}>
            All rooms
        </Button>
    );
    if (!room)
        return (
            <Page>
                {back}
                <Typography>{error || 'Loading room…'}</Typography>
            </Page>
        );
    const mine = user && room.owner_id === user.id;
    const visitor = user?.role === 'member' && !mine;
    return (
        <Page>
            {back}
            <Box sx={{ display: 'grid', gap: 2.75, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1.3fr 1fr' } }}>
                <Gallery photos={roomPhotos(room)} title={room.title} />
                <Panel sx={{ my: 0 }}>
                    <Typography variant="body2" color="text.secondary">
                        {kindLabels[room.kind] || kindLabels.room} · {room.room_type}
                    </Typography>
                    <Typography variant="h1">{room.title}</Typography>
                    <Typography sx={{ fontWeight: 700, fontSize: '1.4rem' }}>
                        RM {room.rent}
                        <Typography component="span" variant="body2" color="text.secondary">
                            {' '}
                            / month
                        </Typography>
                    </Typography>
                    <Fact icon={<MapPin size={18} />}>
                        {room.area}, near {room.campus}
                    </Fact>
                    <Fact icon={<Footprints size={18} />}>{room.transit}</Fact>
                    <Fact icon={<CalendarDays size={18} />}>Free from {showDate(room.available_from)}</Fact>
                    <Fact icon={<Users size={18} />}>{genderLabels[room.gender]}</Fact>
                    <Typography>Posted by {room.poster}</Typography>
                    {!user && (
                        <Button component={RouterLink} to={signInLink('/listing/' + room.id)} variant="contained">
                            Sign in to message the owner
                        </Button>
                    )}
                    {visitor && (
                        <>
                            <MessageOwner room={room} />
                            <SaveRoom id={room.id} />
                        </>
                    )}
                    {user?.role === 'admin' && (
                        <AdminTools post={{ listingId: room.id }} ownerId={room.owner_id} ownerName={room.poster} back="/" />
                    )}
                    {mine && (
                        <Button component={RouterLink} to={'/post/room/' + room.id} variant="outlined" color="secondary">
                            This is your post. Edit it.
                        </Button>
                    )}
                </Panel>
            </Box>
            <Panel sx={{ mt: 3.5 }}>
                <Typography variant="h3">Facilities</Typography>
                <Typography>{room.facilities}</Typography>
                <Typography variant="h3">Living here</Typography>
                {room.lifestyle.length ? <Chips items={room.lifestyle} /> : <Typography>Nothing listed.</Typography>}
                <Typography variant="h3">House rules</Typography>
                <Typography sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{room.rules}</Typography>
                <SafetyNote />
            </Panel>
            {visitor && (
                <>
                    <RequestViewing id={room.id} />
                    <ReportPost post={{ listingId: room.id }} />
                </>
            )}
        </Page>
    );
}
