import { Router } from 'express';
import { database } from '../../shared/database.js';
import { signedIn, requireRole } from '../../shared/auth.js';
import { visiblePost, blocked } from '../../shared/visibility.js';
import { postColumns } from '../listings/routes.js';
import { fitsFlare, lifestyleChoices, sortMatches } from './match.js';

const router = Router();
router.use(signedIn, requireRole('student'));
async function myFlare(id) {
    const { rows } = await database.query('select * from roomflare.flares where student_id=$1', [id]);
    return rows[0] || null;
}
router.get('/', async (request, response) => {
    response.json({ flare: await myFlare(request.user.id), lifestyleChoices });
});
router.put('/', async (request, response) => {
    const body = request.body;
    const maxRent = Number(body.max_rent);
    const moveIn = new Date(body.move_in);
    const area = String(body.area || '');
    const note = String(body.note || '').trim();
    if (
        !Number.isSafeInteger(maxRent) ||
        maxRent < 1 ||
        maxRent > 100000 ||
        !Number.isFinite(moveIn.getTime()) ||
        !['', 'UNIMAS East Campus', 'UNIMAS West Campus'].includes(area) ||
        !['any', 'female', 'male'].includes(body.housemates) ||
        note.length > 500
    )
        return response
            .status(400)
            .json({ error: 'Enter your highest monthly rent, an area and a move-in date.' });
    const needs = Array.isArray(body.needs)
        ? lifestyleChoices.filter((choice) => body.needs.includes(choice))
        : [];
    const { rows } = await database.query(
        `insert into roomflare.flares (student_id,max_rent,area,move_in,housemates,needs,note)
        values ($1,$2,$3,$4,$5,$6,$7) on conflict (student_id) do update set max_rent=excluded.max_rent,
        area=excluded.area, move_in=excluded.move_in, housemates=excluded.housemates,
        needs=excluded.needs, note=excluded.note, updated_at=now() returning *`,
        [
            request.user.id,
            maxRent,
            area,
            moveIn.toISOString().slice(0, 10),
            body.housemates,
            needs,
            note,
        ],
    );
    response.json(rows[0]);
});
router.delete('/', async (request, response) => {
    await database.query('delete from roomflare.flares where student_id=$1', [request.user.id]);
    response.json({ flare: null });
});
// Posts that meet every condition in the student's Room Flare.
router.get('/matches', async (request, response) => {
    const flare = await myFlare(request.user.id);
    if (!flare) return response.json([]);
    const { rows } = await database.query(
        `select ${postColumns}, i.status as interest, i.id as interest_id, i.started_by = $1 as started_by_me
        from roomflare.listings l join roomflare.profiles p on p.id=l.owner_id
        left join roomflare.interests i on i.listing_id=l.id and i.student_id=$1
        where ${visiblePost} and l.owner_id <> $1 and not ${blocked('$1', 'l.owner_id')}`,
        [request.user.id],
    );
    response.json(sortMatches(rows.filter((listing) => fitsFlare(listing, flare, request.user))));
});
export default router;
