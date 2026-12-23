import React from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Link from '@mui/material/Link';
import Page from './Page.jsx';

// After signing in, the person comes back to the page they wanted.
export function signInLink(path) {
    return '/account?next=' + encodeURIComponent(path);
}

export default function SignInFirst({ children }) {
    const { pathname } = useLocation();
    return (
        <Page>
            <Alert severity="info">
                <Link component={RouterLink} to={signInLink(pathname)}>
                    Sign in or sign up
                </Link>{' '}
                {children}
            </Alert>
        </Page>
    );
}
