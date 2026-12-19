import React from 'react';
import { useColorScheme } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { Moon, Sun } from 'lucide-react';

// Light/dark switch for the top bar. It starts with the device's own setting,
// and remembers the person's choice after they press it.
export default function ThemeSwitch() {
    const { mode, systemMode, setMode } = useColorScheme();
    if (!mode) return null;
    const dark = (mode === 'system' ? systemMode : mode) === 'dark';
    const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
    return (
        <Tooltip title={label}>
            <IconButton aria-label={label} color="secondary" onClick={() => setMode(dark ? 'light' : 'dark')}>
                {dark ? <Sun size={19} /> : <Moon size={19} />}
            </IconButton>
        </Tooltip>
    );
}
