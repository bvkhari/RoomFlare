import { Router } from 'express';
import { database } from '../../shared/database.js';
import { signedIn, requireRole } from '../../shared/auth.js';

const router = Router();
router.use(signedIn, requireRole('student'));
router.get('/', async (request, response) => {
    const { rows } = await database.query(
        'select l.* from roomflare.listings l join roomflare.shortlists s on s.listing_id=l.id where s.tenant_id=$1 and l.published and not l.filled and not l.hidden order by l.id',
        [request.user.id],
    );
    response.json(rows);
});
router.put('/:id', async (request, response) => {
    await database.query(
        'insert into roomflare.shortlists select $1, id from roomflare.listings where id=$2 and published and not hidden on conflict do nothing',
        [request.user.id, request.params.id],
    );
    response.json({ saved: true });
});
router.delete('/:id', async (request, response) => {
    await database.query('delete from roomflare.shortlists where tenant_id=$1 and listing_id=$2', [
        request.user.id,
        request.params.id,
    ]);
    response.json({ saved: false });
});
export default router;
