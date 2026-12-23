import { Router } from 'express';
import { signedIn } from '../../shared/auth.js';
import { signUp } from './signUp.js';
const router = Router();
router.get('/config', (request, response) =>
    response.json({ url: process.env.SUPABASE_URL, key: process.env.SUPABASE_ANON_KEY }),
);
router.post('/sign-up', signUp);
router.get('/me', signedIn, (request, response) => response.json(request.user));
export default router;
