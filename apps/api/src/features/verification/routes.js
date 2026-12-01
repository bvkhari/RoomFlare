import { Router } from 'express';
import { database } from '../../shared/database.js';
import { signedIn, requireRole } from '../../shared/auth.js';

const router = Router();
router.use(signedIn, requireRole('reviewer'));
router.get('/', async (request, response) => {
    const { rows } = await database.query(
        "select id,name,checked_at from roomflare.profiles where role='landlord' order by name",
    );
    response.json(rows);
});
router.post('/:id', async (request, response) => {
    const { rows } = await database.query(
        "update roomflare.profiles set checked_at=coalesce(checked_at,now()) where id=$1 and role='landlord' returning checked_at",
        [request.params.id],
    );
    if (!rows.length) return response.status(404).json({ error: 'Landlord not found.' });
    response.json(rows[0]);
});
export default router;
