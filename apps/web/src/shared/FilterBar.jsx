import React from 'react';
import InputAdornment from '@mui/material/InputAdornment';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import { Search } from 'lucide-react';
import SelectField from './SelectField.jsx';

// A search box and drop-down filters. The list below changes as you type or choose.
export default function FilterBar({ placeholder, filters, onChange, fields }) {
    const change = (key) => (value) => onChange({ ...filters, [key]: value });
    return (
        <Paper
            component="section"
            aria-label="Search and filter"
            sx={{
                p: 2,
                my: 2.5,
                display: 'grid',
                gap: 1.5,
                gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(' + fields.length + ', 1fr)' },
            }}
        >
            <TextField
                label="Search"
                type="search"
                placeholder={placeholder}
                value={filters.words}
                onChange={(event) => change('words')(event.target.value)}
                sx={{ gridColumn: '1 / -1' }}
                slotProps={{
                    inputLabel: { shrink: true },
                    input: {
                        startAdornment: (
                            <InputAdornment position="start">
                                <Search size={18} />
                            </InputAdornment>
                        ),
                    },
                }}
            />
            {fields.map(([key, label, choices]) => (
                <SelectField key={key} label={label} value={filters[key]} onChange={change(key)} choices={choices} />
            ))}
        </Paper>
    );
}
