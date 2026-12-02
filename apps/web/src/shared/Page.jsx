import React from 'react';
import Container from '@mui/material/Container';

export default function Page({ children }) {
    return (
        <Container component="main" maxWidth="xl" sx={{ py: 4 }}>
            {children}
        </Container>
    );
}
