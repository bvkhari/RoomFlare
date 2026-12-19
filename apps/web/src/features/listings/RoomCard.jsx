import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { MapPin, Footprints, ArrowUpRight, Users, Zap } from 'lucide-react';
import { kindLabels, genderLabels, interestLabel } from '../../shared/labels.js';

function Line({ icon, children }) {
    return (
        <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {icon}
            {children}
        </Typography>
    );
}

export default function RoomCard({ room }) {
    const status = interestLabel(room);
    return (
        <Card component="article" sx={{ borderRadius: 4, borderColor: room.boosted ? 'primary.main' : 'divider' }}>
            <CardActionArea component={RouterLink} to={'/listing/' + room.id}>
                <CardMedia
                    component="img"
                    image={room.image}
                    alt={room.title}
                    loading="lazy"
                    sx={{ aspectRatio: '1.78', objectFit: 'cover' }}
                />
                <Chip
                    label={kindLabels[room.kind] || room.room_type}
                    sx={(theme) => ({ position: 'absolute', top: 12, left: 12, bgcolor: '#fffdf7f2', fontWeight: 600, ...theme.applyStyles('dark', { bgcolor: '#24201cf2' }) })}
                />
                {room.boosted && (
                    <Chip
                        icon={<Zap size={12} />}
                        label="Boosted"
                        color="primary"
                        sx={{ position: 'absolute', top: 12, right: 12, fontWeight: 700 }}
                    />
                )}
                <CardContent>
                    <Stack spacing={0.5}>
                        <Line icon={<MapPin size={14} />}>Near {room.campus}</Line>
                        <Typography variant="h3" component="h3" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            {room.title}
                            <ArrowUpRight size={17} />
                        </Typography>
                        <Line icon={<Footprints size={14} />}>
                            {room.transit} · {room.room_type}
                        </Line>
                        <Line icon={<Users size={14} />}>{genderLabels[room.gender]}</Line>
                        <Divider sx={{ pt: 1 }} />
                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', pt: 0.5 }}>
                            <Typography sx={{ fontWeight: 700 }}>
                                RM {room.rent}
                                <Typography component="span" variant="body2" color="text.secondary">
                                    {' '}
                                    / month
                                </Typography>
                            </Typography>
                            {status && <Chip color="success" variant="outlined" label={status} />}
                        </Stack>
                    </Stack>
                </CardContent>
            </CardActionArea>
        </Card>
    );
}
