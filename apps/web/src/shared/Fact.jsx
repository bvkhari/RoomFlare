import React from 'react';
import Typography from '@mui/material/Typography';

// One line with a small picture in front, such as a place or a date.
export default function Fact({ icon, small, children }) {
    return (
        <Typography
            variant={small ? 'body2' : 'body1'}
            color={small ? 'text.secondary' : undefined}
            sx={{ display: 'flex', alignItems: 'center', gap: small ? 1 : 1.25, '& svg': { flexShrink: 0 } }}
        >
            {icon}
            {children}
        </Typography>
    );
}
