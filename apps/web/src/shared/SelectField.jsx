import React from 'react';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';

// A drop-down list. Each choice is [value, text].
export default function SelectField({ label, value, onChange, choices, helperText }) {
    return (
        <TextField
            select
            label={label}
            value={value}
            helperText={helperText}
            onChange={(event) => onChange(event.target.value)}
            slotProps={{ inputLabel: { shrink: true }, select: { displayEmpty: true } }}
        >
            {choices.map(([value, text]) => (
                <MenuItem key={value} value={value}>
                    {text}
                </MenuItem>
            ))}
        </TextField>
    );
}
