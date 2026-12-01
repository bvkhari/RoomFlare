import { Router } from 'express';
import { database } from '../../shared/database.js';
import { signedIn, requireRole } from '../../shared/auth.js';

const router = Router();
router.use(signedIn);
router.get('/disputes', requireRole('reviewer'), async (request, response) => {
    const { rows } = await database.query(`select b.id,l.title,p.name from roomflare.bookings b
        join roomflare.viewings v on v.id=b.viewing_id join roomflare.listings l on l.id=v.listing_id
        join roomflare.profiles p on p.id=v.tenant_id where b.status='disputed' order by b.id`);
    response.json(rows);
});
router.post('/:id/refund', requireRole('reviewer'), async (request, response) => {
    const { rows } = await database.query(
        "update roomflare.bookings set status='refunded' where id=$1 and status='disputed' returning status",
        [request.params.id],
    );
    if (!rows.length)
        return response.status(409).json({ error: 'No open dispute for this booking.' });
    response.json(rows[0]);
});
router.use(requireRole('tenant'));
router.get('/listing/:id', async (request, response) => {
    const { rows } = await database.query(
        `select p.checked_at, v.status as viewing, b.id as booking_id, b.status as deposit
        from roomflare.listings l join roomflare.profiles p on p.id=l.owner_id
        left join roomflare.viewings v on v.listing_id=l.id and v.tenant_id=$1
        left join roomflare.bookings b on b.viewing_id=v.id where l.id=$2`,
        [request.user.id, request.params.id],
    );
    if (!rows.length) return response.status(404).json({ error: 'Room not found.' });
    response.json(rows[0]);
});
router.post('/listing/:id', async (request, response) => {
    const { rows } = await database.query(
        `insert into roomflare.bookings (viewing_id)
        select v.id from roomflare.viewings v join roomflare.listings l on l.id=v.listing_id
        join roomflare.profiles p on p.id=l.owner_id where v.tenant_id=$1 and v.listing_id=$2
        and v.status='completed' and p.checked_at is not null and l.published
        on conflict (viewing_id) do update set viewing_id=excluded.viewing_id returning id,status`,
        [request.user.id, request.params.id],
    );
    if (!rows.length)
        return response
            .status(409)
            .json({ error: 'Complete both checks before simulating the deposit.' });
    response.json(rows[0]);
});
router.post('/:id/:action', async (request, response) => {
    const { id, action } = request.params;
    if (!['release', 'dispute'].includes(action))
        return response.status(400).json({ error: 'Unknown booking action.' });
    const status = action === 'release' ? 'released' : 'disputed';
    const { rows } = await database.query(
        `update roomflare.bookings b set status=$1 from roomflare.viewings v
        where b.viewing_id=v.id and v.tenant_id=$2 and b.id=$3 and b.status='held' returning b.status`,
        [status, request.user.id, id],
    );
    if (!rows.length)
        return response.status(409).json({ error: 'Only a held deposit can change.' });
    response.json(rows[0]);
});
export default router;
