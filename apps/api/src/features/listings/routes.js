import { Router } from 'express';
import { database } from '../../shared/database.js';
import { wholeNumberId } from '../../shared/input.js';
import { visiblePost, firstName } from '../../shared/visibility.js';
import { photoList } from './photos.js';
import manage from './manage.js';

// Room posts that everyone can browse without an account.
const router = Router();
router.use('/manage', manage);
router.param('id', wholeNumberId);
export const postColumns = `l.*, ${firstName('p')} as poster, ${photoList}`;
router.get('/', async (request, response) => {
    const { rows } = await database.query(
        `select ${postColumns} from roomflare.listings l
        left join roomflare.profiles p on p.id=l.owner_id where ${visiblePost} order by l.id desc`,
    );
    response.json(rows);
});
router.get('/:id', async (request, response) => {
    const { rows } = await database.query(
        `select ${postColumns} from roomflare.listings l
        left join roomflare.profiles p on p.id=l.owner_id where l.id = $1 and ${visiblePost}`,
        [request.params.id],
    );
    if (!rows.length) return response.status(404).json({ error: 'Post not found.' });
    response.json(rows[0]);
});
export default router;
