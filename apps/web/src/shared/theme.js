import { createTheme } from '@mui/material/styles';

// RoomFlare colours and fonts, applied to every Material UI component.
export const theme = createTheme({
    palette: {
        primary: { main: '#ae4d2d' },
        secondary: { main: '#1c3036' },
        success: { main: '#2d5a3d' },
        text: { primary: '#1c3036', secondary: '#686c66' },
        background: { default: '#faf9f5', paper: '#ffffff' },
        divider: '#dddcd4',
    },
    shape: { borderRadius: 10 },
    typography: {
        fontFamily: "'DM Sans', sans-serif",
        h1: { fontFamily: "'DM Serif Text', Georgia, serif", fontSize: 'clamp(32px, 4vw, 48px)', letterSpacing: '-0.04em' },
        h2: { fontFamily: "'DM Serif Text', Georgia, serif", fontSize: 'clamp(26px, 3vw, 40px)', letterSpacing: '-0.04em' },
        h3: { fontSize: '1.15rem', fontWeight: 700 },
        button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
        MuiButton: { defaultProps: { disableElevation: true } },
        MuiPaper: { defaultProps: { variant: 'outlined' }, styleOverrides: { rounded: { borderRadius: 16 } } },
        MuiCard: { defaultProps: { variant: 'outlined' } },
        MuiTextField: { defaultProps: { fullWidth: true, size: 'small' } },
        MuiChip: { defaultProps: { size: 'small' } },
    },
});
