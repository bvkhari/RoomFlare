import { Router } from 'express';
import { database } from '../../shared/database.js';

import manage from './manage.js';

const router = Router();
router.use('/manage', manage);
router.get('/', async (request, response) => {
    const result = await database.query('select * from roomflare.listings where published order by id');
    response.json(result.rows);
});
router.get('/:id', async (request, response) => {
    const id = Number(request.params.id);
    if (!Number.isSafeInteger(id)) return response.status(404).json({error: 'Room not found.'});
    const { rows } = await database.query('select * from roomflare.listings where id = $1 and published', [id]);
    if (!rows.length) return response.status(404).json({error: 'Room not found.'});
    response.json(rows[0]);
});
export default router;
