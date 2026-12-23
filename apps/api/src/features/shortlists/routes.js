import { Router } from 'express';
import { database } from '../../shared/database.js';
import { signedIn, requireRole } from '../../shared/auth.js';
import { wholeNumberId } from '../../shared/input.js';
import { visiblePost } from '../../shared/visibility.js';
import { postColumns } from '../listings/routes.js';

const router = Router();
router.use(signedIn, requireRole('member'));
router.param('id', wholeNumberId);
router.get('/', async (request, response) => {
    const { rows } = await database.query(
        `select ${postColumns} from roomflare.listings l join roomflare.shortlists s on s.listing_id=l.id
        left join roomflare.profiles p on p.id=l.owner_id where s.tenant_id=$1 and ${visiblePost} order by l.id`,
        [request.user.id],
    );
    response.json(rows);
});
router.put('/:id', async (request, response) => {
    await database.query(
        `insert into roomflare.shortlists select $1, l.id from roomflare.listings l
        where l.id=$2 and ${visiblePost} on conflict do nothing`,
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
