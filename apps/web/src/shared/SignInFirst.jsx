import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Link from '@mui/material/Link';
import Page from './Page.jsx';

export default function SignInFirst({ children }) {
    return (
        <Page>
            <Alert severity="info">
                <Link component={RouterLink} to="/account">
                    Sign in as a student
                </Link>{' '}
                {children}
            </Alert>
        </Page>
    );
}
