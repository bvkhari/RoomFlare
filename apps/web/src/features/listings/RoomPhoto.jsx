import React from 'react';
import Box from '@mui/material/Box';
import { ImageOff } from 'lucide-react';

export default function RoomPhoto({ src, alt, sx }) {
    if (src)
        return <Box component="img" src={src} alt={alt} loading="lazy" sx={{ display: 'block', width: '100%', objectFit: 'cover', ...sx }} />;
    return (
        <Box
            role="img"
            aria-label="No photo"
            sx={{ display: 'grid', placeItems: 'center', width: '100%', bgcolor: 'action.hover', color: 'text.secondary', ...sx }}
        >
            <ImageOff size={34} />
        </Box>
    );
}
