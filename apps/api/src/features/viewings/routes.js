import { Router } from 'express';
import { database } from '../../shared/database.js';
import { signedIn, requireRole } from '../../shared/auth.js';

const router = Router();
router.use(signedIn);
router.get('/', async (request, response) => {
    const { rows } = await database.query(
        `select v.*, l.title, p.name as tenant from roomflare.viewings v
        join roomflare.listings l on l.id=v.listing_id join roomflare.profiles p on p.id=v.tenant_id
        where $1 in (v.tenant_id,l.owner_id) order by v.scheduled_at`,
        [request.user.id],
    );
    response.json(rows);
});
router.post('/', requireRole('tenant'), async (request, response) => {
    const time = new Date(request.body.time);
    if (!Number.isFinite(time.getTime()) || time <= new Date())
        return response.status(400).json({ error: 'Choose a future time.' });
    const { rows } = await database.query(
        `insert into roomflare.viewings (tenant_id,listing_id,scheduled_at)
        select $1, id, $3 from roomflare.listings where id=$2 and published
        on conflict (tenant_id,listing_id) do update set scheduled_at=excluded.scheduled_at
        where roomflare.viewings.status='requested' returning *`,
        [request.user.id, request.body.listingId, time],
    );
    if (!rows.length)
        return response.status(409).json({ error: 'This viewing cannot be scheduled again.' });
    response.json(rows[0]);
});
router.post('/:id/confirm', requireRole('landlord'), async (request, response) => {
    const { rows } = await database.query(
        `update roomflare.viewings v set status='confirmed'
        from roomflare.listings l where v.listing_id=l.id and l.owner_id=$1 and v.id=$2 and v.status='requested' returning v.*`,
        [request.user.id, request.params.id],
    );
    if (!rows.length) return response.status(409).json({ error: 'No pending viewing to confirm.' });
    response.json(rows[0]);
});
router.get('/review', requireRole('reviewer'), async (request, response) => {
    const { rows } =
        await database.query(`select v.id,l.title,p.name as tenant,v.scheduled_at from roomflare.viewings v
        join roomflare.listings l on l.id=v.listing_id join roomflare.profiles p on p.id=v.tenant_id
        where v.status='confirmed' order by v.scheduled_at`);
    response.json(rows);
});
router.post('/:id/complete', requireRole('reviewer'), async (request, response) => {
    const { rows } = await database.query(
        "update roomflare.viewings set status='completed',completed_at=now() where id=$1 and status='confirmed' returning *",
        [request.params.id],
    );
    if (!rows.length)
        return response.status(409).json({ error: 'Confirm the viewing before completing it.' });
    response.json(rows[0]);
});
export default router;
