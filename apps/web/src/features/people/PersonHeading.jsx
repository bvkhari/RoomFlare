import React from 'react';
import Avatar from '@mui/material/Avatar';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { personGender } from '../../shared/labels.js';
import Chips from '../../shared/Chips.jsx';

export function wantsToBe(person) {
    return [person.as_roommate && 'Roommate', person.as_tenant && 'Tenant'].filter(Boolean);
}

export default function PersonHeading({ person, large }) {
    const size = large ? 72 : 48;
    return (
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
            <Avatar sx={{ width: size, height: size, bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 700 }}>{person.name[0]}</Avatar>
            <Stack spacing={0.75}>
                <Typography variant={large ? 'h1' : 'h3'} component={large ? 'h1' : 'h3'}>
                    {person.name}
                </Typography>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                        {personGender[person.gender]}
                    </Typography>
                    <Chips color="primary" items={wantsToBe(person)} />
                </Stack>
            </Stack>
        </Stack>
    );
}
