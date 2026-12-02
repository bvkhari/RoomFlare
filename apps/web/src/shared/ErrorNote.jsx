import React from 'react';
import Alert from '@mui/material/Alert';

export default function ErrorNote({ error }) {
    if (!error) return null;
    return <Alert severity="error">{error}</Alert>;
}
