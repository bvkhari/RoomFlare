import { Router } from 'express';
import { database } from '../../shared/database.js';

const router = Router();
router.get('/', async (request, response) => {
    const result = await database.query('select * from roomflare.listings where published order by id');
    response.json(result.rows);
});
export default router;
