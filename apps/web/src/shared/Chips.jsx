import React from 'react';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';

export default function Chips({ items, color = 'success' }) {
    return (
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
            {items.map((item) => (
                <Chip key={item} color={color} variant="outlined" label={item} />
            ))}
        </Stack>
    );
}
