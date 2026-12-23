import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';

// A button that opens a small list of links. Each link is [address, text].
export default function LinkMenu({ label, links, ...button }) {
    const [anchor, setAnchor] = useState(null);
    const close = () => setAnchor(null);
    return (
        <>
            <Button
                {...button}
                aria-haspopup="menu"
                aria-expanded={Boolean(anchor)}
                onClick={(event) => setAnchor(event.currentTarget)}
                sx={{ ml: 0.5 }}
            >
                {label}
            </Button>
            <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={close}>
                {links.map(([to, text]) => (
                    <MenuItem key={to} component={RouterLink} to={to} onClick={close}>
                        {text}
                    </MenuItem>
                ))}
            </Menu>
        </>
    );
}
