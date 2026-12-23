import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chips from '../../shared/Chips.jsx';
import PersonFacts from './PersonFacts.jsx';
import PersonHeading from './PersonHeading.jsx';

export default function PersonCard({ person }) {
    return (
        <Card component="article" sx={{ borderRadius: 4 }}>
            <CardActionArea component={RouterLink} to={'/people/' + person.id} sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}>
                <CardContent>
                    <Stack spacing={1}>
                        <PersonHeading person={person} />
                        <Typography
                            sx={{ py: 0.5, overflow: 'hidden', overflowWrap: 'anywhere', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}
                        >
                            {person.intro}
                        </Typography>
                        <PersonFacts small person={person} />
                        {person.habits.length > 0 && <Chips items={person.habits} />}
                    </Stack>
                </CardContent>
            </CardActionArea>
        </Card>
    );
}
