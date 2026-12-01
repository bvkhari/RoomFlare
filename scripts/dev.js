import { createServer } from 'vite';
import '../apps/api/server.js';

const vite = await createServer();
await vite.listen();
vite.printUrls();
