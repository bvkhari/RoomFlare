import { Router } from 'express';
import { database } from '../../shared/database.js';
import { visiblePost, firstName } from '../../shared/visibility.js';
import { sortMatches } from '../flares/match.js';
import manage from './manage.js';

const router = Router();
router.use('/manage', manage);
export const postColumns = `l.*, ${firstName('p')} as poster`;
router.get('/', async (request, response) => {
    const { rows } = await database.query(
        `select ${postColumns} from roomflare.listings l
        left join roomflare.profiles p on p.id=l.owner_id where ${visiblePost}`,
    );
    response.json(sortMatches(rows));
});
router.get('/:id', async (request, response) => {
    const id = Number(request.params.id);
    if (!Number.isSafeInteger(id)) return response.status(404).json({ error: 'Post not found.' });
    const { rows } = await database.query(
        `select ${postColumns} from roomflare.listings l
        left join roomflare.profiles p on p.id=l.owner_id where l.id = $1 and ${visiblePost}`,
        [id],
    );
    if (!rows.length) return response.status(404).json({ error: 'Post not found.' });
    response.json(rows[0]);
});
export default router;
