import React from 'react';
import Checkbox from '@mui/material/Checkbox';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import FormLabel from '@mui/material/FormLabel';

// A group of tick boxes. "chosen" is the list of ticked items.
export default function CheckList({ label, choices, chosen, onChange }) {
    const toggle = (item) =>
        onChange(chosen.includes(item) ? chosen.filter((other) => other !== item) : [...chosen, item]);
    return (
        <FormControl component="fieldset">
            <FormLabel component="legend">{label}</FormLabel>
            <FormGroup row>
                {choices.map((item) => (
                    <FormControlLabel
                        key={item}
                        label={item}
                        control={<Checkbox checked={chosen.includes(item)} onChange={() => toggle(item)} />}
                    />
                ))}
            </FormGroup>
        </FormControl>
    );
}
