import express from 'express';
import listings from './features/listings/routes.js';

import accounts from './features/accounts/routes.js';

import shortlists from './features/shortlists/routes.js';

import messaging from './features/messaging/routes.js';

import viewings from './features/viewings/routes.js';

import verification from './features/verification/routes.js';

import bookings from './features/bookings/routes.js';

const app = express();
app.use(express.json({ limit: '32kb' }));
app.use('/api/listings', listings);
app.use('/api/accounts', accounts);
app.use('/api/shortlists', shortlists);
app.use('/api/messaging', messaging);
app.use('/api/viewings', viewings);
app.use('/api/verification', verification);
app.use('/api/bookings', bookings);
app.use('/api', (request, response) => response.status(404).json({ error: 'Page not found.' }));
app.use((error, request, response, next) => {
    const status = error.status || 500;
    if (status === 500) console.error(error.message);
    response
        .status(status)
        .json({ error: status >= 500 ? 'Could not complete the request.' : error.message });
});
export default app;
