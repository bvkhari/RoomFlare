import React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ImagePlus, X } from 'lucide-react';
import { useAction } from '../../shared/useAction.js';
import ErrorNote from '../../shared/ErrorNote.jsx';
import { maxPhotos } from '../../../../api/src/features/listings/rules.js';
import { photoTypes, shrinkPhoto } from './shrinkPhoto.js';
import RoomPhoto from './RoomPhoto.jsx';

// "photos" is a list of { src, blob }. Only new photos have a blob, which still has to be uploaded.
export default function PhotoPicker({ photos, onAdd, onRemove }) {
    const action = useAction();
    async function choose(files) {
        if (photos.length + files.length > maxPhotos)
            throw new Error('A post can have up to ' + maxPhotos + ' photos.');
        const added = [];
        for (const file of files) {
            const blob = await shrinkPhoto(file);
            added.push({ blob, src: URL.createObjectURL(blob) });
        }
        onAdd(added);
    }
    return (
        <Stack spacing={1.25}>
            <Typography variant="h3">Photos</Typography>
            <Typography variant="body2" color="text.secondary">
                Up to {maxPhotos} photos. JPG, PNG or WebP. The first one is the main photo.
            </Typography>
            <Stack direction="row" spacing={1.25} useFlexGap sx={{ flexWrap: 'wrap' }}>
                {photos.map((photo, index) => (
                    <Box key={photo.src} sx={{ position: 'relative', width: 130 }}>
                        <RoomPhoto src={photo.src} alt={'Photo ' + (index + 1)} sx={{ aspectRatio: '1.4', borderRadius: 2 }} />
                        <IconButton
                            size="small"
                            aria-label={'Remove photo ' + (index + 1)}
                            onClick={() => onRemove(photo)}
                            sx={{ position: 'absolute', top: 4, right: 4, bgcolor: 'background.paper', '&:hover': { bgcolor: 'background.default' } }}
                        >
                            <X size={15} />
                        </IconButton>
                    </Box>
                ))}
            </Stack>
            <div>
                <Button
                    component="label"
                    variant="outlined"
                    color="secondary"
                    startIcon={<ImagePlus size={17} />}
                    disabled={action.busy || photos.length >= maxPhotos}
                >
                    Add photos
                    <input
                        hidden
                        type="file"
                        multiple
                        accept={photoTypes.join(',')}
                        onChange={(event) => {
                            const files = [...event.target.files];
                            event.target.value = '';
                            action.act(() => choose(files));
                        }}
                    />
                </Button>
            </div>
            <ErrorNote error={action.error} />
        </Stack>
    );
}
