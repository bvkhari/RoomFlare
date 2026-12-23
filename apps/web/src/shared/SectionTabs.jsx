import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { House, Users } from 'lucide-react';

// The two parts of RoomFlare, shown at the top of both lists.
export default function SectionTabs({ value }) {
    const tab = { iconPosition: 'start', component: RouterLink, sx: { minHeight: 56, fontSize: '1.05rem' } };
    return (
        <Tabs value={value} variant="fullWidth" aria-label="Parts of RoomFlare" sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tab value="rooms" to="/" icon={<House size={19} />} label="Rooms" {...tab} />
            <Tab value="people" to="/people" icon={<Users size={19} />} label="People" {...tab} />
        </Tabs>
    );
}
