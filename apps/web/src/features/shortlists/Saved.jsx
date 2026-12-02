import React from 'react';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import { useLoad } from '../../shared/useLoad.js';
import RoomCard from '../listings/RoomCard.jsx';
import Page from '../../shared/Page.jsx';
import CardGrid from '../../shared/CardGrid.jsx';
import ErrorNote from '../../shared/ErrorNote.jsx';

export default function Saved() {
    const { data, error } = useLoad('/shortlists');
    return (
        <Page>
            <Typography variant="h1" sx={{ mb: 2.5 }}>
                Saved rooms
            </Typography>
            <ErrorNote error={error} />
            {data?.length === 0 && <Alert severity="info">Save a room from its listing to find it here.</Alert>}
            <CardGrid>
                {data?.map((room) => (
                    <RoomCard key={room.id} room={room} />
                ))}
            </CardGrid>
        </Page>
    );
}
