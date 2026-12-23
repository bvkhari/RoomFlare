import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { MapPin, Footprints, Users } from 'lucide-react';
import { kindLabels, genderLabels } from '../../shared/labels.js';
import Fact from '../../shared/Fact.jsx';
import RoomPhoto from './RoomPhoto.jsx';
import { roomPhotos } from './roomPhotos.js';

export default function RoomCard({ room }) {
    return (
        <Card component="article" sx={{ borderRadius: 4 }}>
            <CardActionArea component={RouterLink} to={'/listing/' + room.id}>
                <RoomPhoto src={roomPhotos(room)[0]} alt={room.title} sx={{ aspectRatio: '1.78' }} />
                <Chip
                    label={kindLabels[room.kind] || kindLabels.room}
                    sx={(theme) => ({ position: 'absolute', top: 12, left: 12, bgcolor: '#fffdf7f2', fontWeight: 600, ...theme.applyStyles('dark', { bgcolor: '#24201cf2' }) })}
                />
                <CardContent>
                    <Stack spacing={0.75}>
                        <Typography sx={{ fontWeight: 700, fontSize: '1.25rem' }}>
                            RM {room.rent}
                            <Typography component="span" variant="body2" color="text.secondary">
                                {' '}
                                / month
                            </Typography>
                        </Typography>
                        <Typography variant="h3">{room.title}</Typography>
                        <Fact small icon={<MapPin size={14} />}>
                            {room.room_type} near {room.campus}
                        </Fact>
                        <Fact small icon={<Footprints size={14} />}>
                            {room.transit}
                        </Fact>
                        <Fact small icon={<Users size={14} />}>
                            {genderLabels[room.gender]}
                        </Fact>
                    </Stack>
                </CardContent>
            </CardActionArea>
        </Card>
    );
}
