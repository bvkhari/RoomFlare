import { Router } from 'express';
import { database } from '../../shared/database.js';
import { signedIn, requireRole } from '../../shared/auth.js';
import { visiblePost } from '../../shared/visibility.js';

const router = Router();
router.use(signedIn, requireRole('student'));
router.get('/', async (request, response) => {
    const { rows } = await database.query(
        `select v.*, l.title, l.owner_id, p.name as seeker, owner.name as poster from roomflare.viewings v
        join roomflare.listings l on l.id=v.listing_id join roomflare.profiles p on p.id=v.tenant_id
        join roomflare.profiles owner on owner.id=l.owner_id
        where $1 in (v.tenant_id,l.owner_id) order by v.scheduled_at`,
        [request.user.id],
    );
    response.json(rows);
});
// A student can ask to see a room once they have matched with its poster.
router.post('/', async (request, response) => {
    const time = new Date(request.body.time);
    if (!Number.isFinite(time.getTime()) || time <= new Date())
        return response.status(400).json({ error: 'Choose a future time.' });
    const { rows } = await database.query(
        `insert into roomflare.viewings (tenant_id,listing_id,scheduled_at)
        select $1, l.id, $3 from roomflare.listings l join roomflare.interests i
        on i.listing_id=l.id and i.student_id=$1 and i.status='matched'
        where l.id=$2 and ${visiblePost}
        on conflict (tenant_id,listing_id) do update set scheduled_at=excluded.scheduled_at
        where roomflare.viewings.status='requested' returning *`,
        [request.user.id, request.body.listingId, time],
    );
    if (!rows.length)
        return response
            .status(409)
            .json({ error: 'Match with the poster first, or this viewing is already confirmed.' });
    response.json(rows[0]);
});
router.post('/:id/confirm', async (request, response) => {
    const { rows } = await database.query(
        `update roomflare.viewings v set status='confirmed'
        from roomflare.listings l where v.listing_id=l.id and l.owner_id=$1 and v.id=$2 and v.status='requested' returning v.*`,
        [request.user.id, request.params.id],
    );
    if (!rows.length) return response.status(409).json({ error: 'No pending viewing to confirm.' });
    response.json(rows[0]);
});
export default router;
