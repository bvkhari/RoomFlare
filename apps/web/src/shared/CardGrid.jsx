import React from 'react';
import Box from '@mui/material/Box';

export default function CardGrid({ children }) {
    return (
        <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' } }}>
            {children}
        </Box>
    );
}
