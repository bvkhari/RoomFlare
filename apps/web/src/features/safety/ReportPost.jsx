import React, { useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { Flag } from 'lucide-react';
import { api } from '../../shared/api.js';
import { useAction } from '../../shared/useAction.js';
import ErrorNote from '../../shared/ErrorNote.jsx';

const shared = ['Looks unsafe or like a scam', 'Rude or unfair to some people'];
const roomReasons = ['Photos do not match the room', 'Wrong price or details', ...shared];
const personReasons = ['Not a real person', 'Wrong or false details', ...shared];

// Opens a pop-up window where a person picks what is wrong with a post.
// "post" is { listingId } for a room or { personId } for a person.
export default function ReportPost({ post }) {
    const reasons = post.personId ? personReasons : roomReasons;
    const [open, setOpen] = useState(false);
    const [reason, setReason] = useState(reasons[0]);
    const [sent, setSent] = useState(false);
    const action = useAction();
    async function report() {
        await api('/safety/reports', { method: 'POST', body: { ...post, reason } });
        setSent(true);
        setOpen(false);
    }
    if (sent) return <Alert severity="success">Thanks. A moderator will look at this post.</Alert>;
    return (
        <>
            <Button color="secondary" startIcon={<Flag size={16} />} onClick={() => setOpen(true)}>
                Report this post
            </Button>
            <Dialog
                open={open}
                onClose={() => setOpen(false)}
                fullWidth
                maxWidth="xs"
                slotProps={{
                    paper: {
                        component: 'form',
                        onSubmit: (e) => {
                            e.preventDefault();
                            action.act(report);
                        },
                    },
                }}
            >
                <DialogTitle>Report this post</DialogTitle>
                <DialogContent>
                    <TextField
                        select
                        label="What is wrong?"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        sx={{ mt: 1, mb: 1 }}
                    >
                        {reasons.map((item) => (
                            <MenuItem key={item} value={item}>
                                {item}
                            </MenuItem>
                        ))}
                    </TextField>
                    <ErrorNote error={action.error} />
                </DialogContent>
                <DialogActions>
                    <Button color="secondary" onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button type="submit" variant="contained" disabled={action.busy}>
                        Send report
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
