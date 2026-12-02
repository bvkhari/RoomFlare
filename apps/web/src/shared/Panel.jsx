import React from 'react';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';

// A white box with a border, used for each section of a page.
export default function Panel({ children, component, onSubmit, sx }) {
    return (
        <Paper
            component={component || 'section'}
            onSubmit={onSubmit}
            sx={{ p: 3, my: 2.5, ...sx }}
        >
            <Stack spacing={2}>{children}</Stack>
        </Paper>
    );
}
