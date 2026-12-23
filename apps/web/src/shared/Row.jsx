import React from 'react';
import Stack from '@mui/material/Stack';

// Text on the left and buttons on the right. On a phone they go under each other.
export default function Row({ children }) {
    return (
        <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={1.5}
            sx={{ justifyContent: 'space-between', alignItems: { md: 'center' } }}
        >
            {children}
        </Stack>
    );
}
