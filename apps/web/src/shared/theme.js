import { createTheme } from '@mui/material/styles';

// RoomFlare colours and fonts, applied to every Material UI component.
// Two colour sets: the usual light one, and a warm dark brown one for dark mode.
// The chosen set is shown as data-mui-color-scheme="light" or "dark" on the <html> tag.
export const theme = createTheme({
    cssVariables: { colorSchemeSelector: 'data-mui-color-scheme' },
    colorSchemes: {
        light: {
            palette: {
                primary: { main: '#ae4d2d' },
                secondary: { main: '#1c3036' },
                success: { main: '#2d5a3d' },
                text: { primary: '#1c3036', secondary: '#686c66' },
                background: { default: '#faf9f5', paper: '#ffffff' },
                divider: '#dddcd4',
            },
        },
        dark: {
            palette: {
                primary: { main: '#e08a68', contrastText: '#1a1714' },
                secondary: { main: '#9cc0c4', contrastText: '#1a1714' },
                success: { main: '#86c59a', contrastText: '#1a1714' },
                error: { main: '#f08a80', contrastText: '#1a1714' },
                text: { primary: '#f2ede4', secondary: '#b8b0a4' },
                background: { default: '#1a1714', paper: '#24201c' },
                divider: '#3d3731',
            },
        },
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
        MuiPaper: {
            defaultProps: { variant: 'outlined' },
            styleOverrides: {
                rounded: { borderRadius: 16 },
                // Pop-ups and menus sit "higher", so they get a slightly lighter brown in dark mode.
                elevation: ({ theme }) => theme.applyStyles('dark', { backgroundColor: '#2e2924', backgroundImage: 'none' }),
            },
        },
        MuiCard: { defaultProps: { variant: 'outlined' } },
        MuiTextField: { defaultProps: { fullWidth: true, size: 'small' } },
        MuiChip: { defaultProps: { size: 'small' } },
    },
});
