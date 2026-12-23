import { Router } from 'express';
import { database } from '../../shared/database.js';
import { signedIn, requireRole } from '../../shared/auth.js';
import { isId, wholeNumberId } from '../../shared/input.js';
import { blocked, firstName, visiblePost } from '../../shared/visibility.js';

const router = Router();
router.use(signedIn, requireRole('member'));
router.param('id', wholeNumberId);
router.get('/', async (request, response) => {
    const { rows } = await database.query(
        `select v.*, l.title, l.owner_id, ${firstName('p')} as seeker, ${firstName('owner')} as poster from roomflare.viewings v
        join roomflare.listings l on l.id=v.listing_id join roomflare.profiles p on p.id=v.tenant_id
        join roomflare.profiles owner on owner.id=l.owner_id
        where $1 in (v.tenant_id,l.owner_id) order by v.scheduled_at`,
        [request.user.id],
    );
    response.json(rows);
});
// A member can ask to see a room once they have messaged its owner.
router.post('/', async (request, response) => {
    const { listingId, time: asked } = request.body || {};
    const time = new Date(asked);
    const nextYear = Date.now() + 366 * 86400000;
    if (!(time > new Date() && time < nextYear))
        return response.status(400).json({ error: 'Choose a time in the next 12 months.' });
    if (!isId(listingId)) return response.status(404).json({ error: 'Post not found.' });
    const { rows } = await database.query(
        `insert into roomflare.viewings (tenant_id,listing_id,scheduled_at)
        select $1, l.id, $3 from roomflare.listings l join roomflare.conversations c
        on c.listing_id=l.id and c.tenant_id=$1
        where l.id=$2 and ${visiblePost} and not ${blocked('c.tenant_id', 'l.owner_id')}
        on conflict (tenant_id,listing_id) do update set scheduled_at=excluded.scheduled_at
        where roomflare.viewings.status='requested' returning *`,
        [request.user.id, listingId, time],
    );
    if (!rows.length)
        return response
            .status(409)
            .json({ error: 'Message the owner first. If you did, this viewing is already confirmed.' });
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
