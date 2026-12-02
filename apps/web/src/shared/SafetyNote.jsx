import React from 'react';
import Alert from '@mui/material/Alert';
import { ShieldCheck } from 'lucide-react';

export default function SafetyNote() {
    return (
        <Alert severity="warning" icon={<ShieldCheck size={20} />} sx={{ my: 2 }}>
            See the room in person and check the rental agreement before you pay anyone.
            RoomFlare never collects or holds deposits.
        </Alert>
    );
}
