import { Router } from 'express';
import { database } from '../../shared/database.js';
import { signedIn, requireRole } from '../../shared/auth.js';
import { wholeNumberId } from '../../shared/input.js';
import { addPhoto, photoList, readPhoto, removePhoto } from './photos.js';
import { cleanRoom } from './rules.js';

// A person's own room posts. Every query checks owner_id, so nobody can change another
// person's post.
const router = Router();
router.use(signedIn, requireRole('member'));
router.param('id', wholeNumberId);

router.get('/', async (request, response) => {
    const { rows } = await database.query(
        `select l.*, ${photoList},
        (select count(*)::int from roomflare.reports r where r.listing_id=l.id and r.status='open') as open_reports
        from roomflare.listings l where l.owner_id = $1 order by l.id desc`,
        [request.user.id],
    );
    response.json(rows);
});

async function save(request, response) {
    const room = cleanRoom(request.body);
    if (!room)
        return response
            .status(400)
            .json({ error: 'Fill in every field and enter a positive monthly rent.' });
    const values = [
        room.title,
        room.area,
        room.campus,
        room.transit,
        room.room_type,
        room.facilities,
        room.rules,
        room.rent,
        room.kind,
        room.gender,
        room.available_from,
        room.lifestyle,
        room.published,
        request.user.id,
    ];
    let sql = `insert into roomflare.listings
        (title,area,campus,transit,room_type,facilities,rules,rent,kind,gender,available_from,lifestyle,published,owner_id)
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) returning *`;
    if (request.params.id) {
        sql = `update roomflare.listings set title=$1,area=$2,campus=$3,transit=$4,room_type=$5,facilities=$6,
            rules=$7,rent=$8,kind=$9,gender=$10,available_from=$11,lifestyle=$12,published=$13
            where owner_id=$14 and id=$15 returning *`;
        values.push(request.params.id);
    }
    const { rows } = await database.query(sql, values);
    if (!rows.length) return response.status(404).json({ error: 'Post not found.' });
    response.json(rows[0]);
}
router.post('/', save);
router.put('/:id', save);

// Close a post once the room is taken, or open it again.
router.post('/:id/filled', async (request, response) => {
    const { rows } = await database.query(
        'update roomflare.listings set filled=$1 where owner_id=$2 and id=$3 returning *',
        [request.body?.filled !== false, request.user.id, request.params.id],
    );
    if (!rows.length) return response.status(404).json({ error: 'Post not found.' });
    response.json(rows[0]);
});

router.post('/:id/photos', readPhoto, addPhoto);
router.delete('/:id/photos/:photoId', removePhoto);
export default router;
