import { Router } from 'express';
import { database } from '../../shared/database.js';
import { signedIn, requireRole } from '../../shared/auth.js';

const router = Router();
router.use(signedIn, requireRole('landlord'));
router.get('/', async (request, response) => {
    const { rows } = await database.query(
        'select * from roomflare.listings where owner_id = $1 order by id',
        [request.user.id],
    );
    response.json(rows);
});
async function save(request, response) {
    const fields = ['title', 'area', 'campus', 'transit', 'room_type', 'rules'];
    const values = fields.map((key) => String(request.body[key] || '').trim());
    const rent = Number(request.body.rent);
    if (
        values.some((value) => !value || value.length > 500) ||
        !Number.isSafeInteger(rent) ||
        rent < 1 ||
        rent > 100000
    ) {
        return response
            .status(400)
            .json({ error: 'Fill in every field and enter a positive monthly rent.' });
    }
    values.push(rent, request.body.published === true, request.user.id);
    let sql =
        "insert into roomflare.listings (title,area,campus,transit,room_type,rules,rent,published,owner_id,image) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,'/rooms/park.jpg') returning *";
    if (request.params.id) {
        sql =
            'update roomflare.listings set title=$1,area=$2,campus=$3,transit=$4,room_type=$5,rules=$6,rent=$7,published=$8 where owner_id=$9 and id=$10 returning *';
        values.push(request.params.id);
    }
    const { rows } = await database.query(sql, values);
    if (!rows.length) return response.status(404).json({ error: 'Listing not found.' });
    response.json(rows[0]);
}
router.post('/', save);
router.put('/:id', save);
export default router;
