import React, { useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ArrowLeft, GraduationCap, Footprints, CalendarDays, Users, BadgeCheck } from 'lucide-react';
import { useLoad } from '../../shared/useLoad.js';
import { kindLabels, genderLabels, showDate } from '../../shared/labels.js';
import SafetyNote from '../../shared/SafetyNote.jsx';
import Page from '../../shared/Page.jsx';
import Panel from '../../shared/Panel.jsx';
import RequestViewing from '../viewings/RequestViewing.jsx';
import Interested from '../matches/Interested.jsx';
import SaveRoom from '../shortlists/SaveRoom.jsx';
import ReportPost from '../safety/ReportPost.jsx';
import { currentUser } from '../accounts/session.js';

function Fact({ icon, children }) {
    return (
        <Typography sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            {icon}
            {children}
        </Typography>
    );
}

export default function RoomDetails() {
    const { id } = useParams();
    const [revision, reload] = useState(0);
    const { data: room, error } = useLoad('/listings/' + id);
    const user = currentUser();
    if (!room)
        return (
            <Page>
                <Panel>
                    <Typography>{error || 'Loading post…'}</Typography>
                    <div>
                        <Button component={RouterLink} to="/">
                            Explore posts
                        </Button>
                    </div>
                </Panel>
            </Page>
        );
    const mine = user && room.owner_id === user.id;
    const student = user?.role === 'student' && !mine;
    return (
        <Page>
            <Button component={RouterLink} to="/" color="secondary" startIcon={<ArrowLeft size={16} />} sx={{ mb: 2 }}>
                Explore posts
            </Button>
            <Box sx={{ display: 'grid', gap: 2.75, gridTemplateColumns: { xs: '1fr', md: '1.3fr 1fr' } }}>
                <Box
                    component="img"
                    src={room.image}
                    alt={room.title}
                    sx={{ width: '100%', height: '100%', maxHeight: 460, objectFit: 'cover', borderRadius: 4 }}
                />
                <Panel sx={{ my: 0 }}>
                    <Typography variant="body2" color="text.secondary">
                        {kindLabels[room.kind]} · {room.room_type}
                        {room.boosted && ' · Boosted'}
                    </Typography>
                    <Typography variant="h1">{room.title}</Typography>
                    <Typography sx={{ fontWeight: 700 }}>
                        RM {room.rent}
                        <Typography component="span" variant="body2" color="text.secondary">
                            {' '}
                            / month
                        </Typography>
                    </Typography>
                    <Fact icon={<GraduationCap size={18} />}>
                        {room.area}, near {room.campus}
                    </Fact>
                    <Fact icon={<Footprints size={18} />}>{room.transit}</Fact>
                    <Fact icon={<CalendarDays size={18} />}>Free from {showDate(room.available_from)}</Fact>
                    <Fact icon={<Users size={18} />}>{genderLabels[room.gender]}</Fact>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                        <Typography>Posted by {room.poster}</Typography>
                        {room.email_confirmed && (
                            <Chip color="success" variant="outlined" icon={<BadgeCheck size={14} />} label="University email confirmed" />
                        )}
                    </Stack>
                    <Typography variant="body2" color="text.secondary">
                        The exact address is shared only after you match and agree to talk.
                    </Typography>
                    {!user && (
                        <Button component={RouterLink} to="/account" variant="contained">
                            Sign in to say you are interested
                        </Button>
                    )}
                    {student && (
                        <Stack direction="row" spacing={1.25} sx={{ flexWrap: 'wrap', alignItems: 'flex-start' }}>
                            <Interested id={room.id} onChange={() => reload(revision + 1)} />
                            <SaveRoom id={room.id} />
                        </Stack>
                    )}
                    {mine && (
                        <Button component={RouterLink} to="/manage" variant="outlined" color="secondary">
                            This is your post. Manage it.
                        </Button>
                    )}
                </Panel>
            </Box>
            <Panel sx={{ mt: 3.5 }}>
                <Typography variant="h3">Facilities</Typography>
                <Typography>{room.facilities}</Typography>
                <Typography variant="h3">Living arrangements</Typography>
                <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                    {room.lifestyle.length
                        ? room.lifestyle.map((item) => <Chip color="success" variant="outlined" key={item} label={item} />)
                        : 'None listed'}
                </Stack>
                <Typography variant="h3">House rules</Typography>
                <Typography>{room.rules}</Typography>
                <SafetyNote />
            </Panel>
            {student && (
                <>
                    <RequestViewing id={room.id} key={revision} />
                    <ReportPost id={room.id} />
                </>
            )}
        </Page>
    );
}
