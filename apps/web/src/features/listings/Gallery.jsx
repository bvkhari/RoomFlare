import React, { useState } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import RoomPhoto from './RoomPhoto.jsx';

// One big photo. Press a small one to see it big.
export default function Gallery({ photos, title }) {
    const [chosen, setChosen] = useState(0);
    return (
        <Box>
            <RoomPhoto src={photos[chosen]} alt={title} sx={{ aspectRatio: '1.4', borderRadius: 4 }} />
            {photos.length > 1 && (
                <Stack direction="row" spacing={1} useFlexGap sx={{ mt: 1, flexWrap: 'wrap' }}>
                    {photos.map((photo, index) => (
                        <ButtonBase
                            key={photo}
                            aria-label={'Show photo ' + (index + 1)}
                            aria-pressed={index === chosen}
                            onClick={() => setChosen(index)}
                            sx={{ width: 84, borderRadius: 2, overflow: 'hidden', border: 2, borderColor: index === chosen ? 'primary.main' : 'transparent' }}
                        >
                            <RoomPhoto src={photo} alt="" sx={{ aspectRatio: '1.4' }} />
                        </ButtonBase>
                    ))}
                </Stack>
            )}
        </Box>
    );
}
