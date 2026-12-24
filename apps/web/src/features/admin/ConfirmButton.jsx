import React, { useState } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { useAction } from '../../shared/useAction.js';
import ErrorNote from '../../shared/ErrorNote.jsx';

// A red button that asks "are you sure?" before it does anything.
export default function ConfirmButton({ label, title, text, onConfirm, ...button }) {
    const [open, setOpen] = useState(false);
    const action = useAction();
    async function confirm() {
        await onConfirm();
        setOpen(false);
    }
    return (
        <>
            <Button variant="outlined" color="error" {...button} onClick={() => setOpen(true)}>
                {label}
            </Button>
            <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
                <DialogTitle>{title}</DialogTitle>
                <DialogContent>
                    <DialogContentText>{text}</DialogContentText>
                    <ErrorNote error={action.error} />
                </DialogContent>
                <DialogActions>
                    <Button color="secondary" onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button color="error" variant="contained" disabled={action.busy} onClick={() => action.act(confirm)}>
                        {label}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
