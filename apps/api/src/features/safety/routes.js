import { Router } from 'express';
import { database } from '../../shared/database.js';
import { signedIn, requireRole } from '../../shared/auth.js';

const router = Router();
router.use(signedIn);

// Any student can report a wrong or unsafe post.
router.post('/reports', requireRole('student'), async (request, response) => {
    const reason = String(request.body.reason || '').trim();
    if (!reason || reason.length > 500)
        return response.status(400).json({ error: 'Say what is wrong with this post.' });
    const { rows } = await database.query(
        `insert into roomflare.reports (listing_id, reporter_id, reason)
        select id, $2, $3 from roomflare.listings where id=$1 and owner_id <> $2 returning id`,
        [request.body.listingId, request.user.id, reason],
    );
    if (!rows.length) return response.status(404).json({ error: 'Post not found.' });
    response.status(201).json(rows[0]);
});

// The moderator reviews open reports.
router.get('/reports', requireRole('moderator'), async (request, response) => {
    const { rows } = await database.query(
        `select r.id, r.reason, r.created_at, l.id as listing_id, l.title, l.hidden,
        reporter.name as reporter, poster.name as poster from roomflare.reports r
        join roomflare.listings l on l.id=r.listing_id
        join roomflare.profiles reporter on reporter.id=r.reporter_id
        left join roomflare.profiles poster on poster.id=l.owner_id
        where r.status='open' order by r.id`,
    );
    response.json(rows);
});
router.post('/reports/:id/:decision', requireRole('moderator'), async (request, response) => {
    const { id, decision } = request.params;
    if (!['hide', 'dismiss'].includes(decision))
        return response.status(400).json({ error: 'Choose hide or dismiss.' });
    const status = decision === 'hide' ? 'hidden' : 'dismissed';
    const { rows } = await database.query(
        "update roomflare.reports set status=$1 where id=$2 and status='open' returning listing_id",
        [status, id],
    );
    if (!rows.length) return response.status(409).json({ error: 'This report is already closed.' });
    if (decision === 'hide') {
        await database.query('update roomflare.listings set hidden=true where id=$1', [
            rows[0].listing_id,
        ]);
        await database.query(
            "update roomflare.reports set status='hidden' where listing_id=$1 and status='open'",
            [rows[0].listing_id],
        );
    }
    response.json({ status });
});

// Students can block someone so that person cannot contact them.
router.get('/blocks', requireRole('student'), async (request, response) => {
    const { rows } = await database.query(
        `select p.id, p.name from roomflare.blocks b join roomflare.profiles p on p.id=b.blocked_id
        where b.blocker_id=$1 order by p.name`,
        [request.user.id],
    );
    response.json(rows);
});
router.put('/blocks/:id', requireRole('student'), async (request, response) => {
    if (request.params.id === request.user.id)
        return response.status(400).json({ error: 'You cannot block yourself.' });
    const { rows } = await database.query(
        `insert into roomflare.blocks select $1, id from roomflare.profiles where id::text=$2
        on conflict do nothing returning blocked_id`,
        [request.user.id, request.params.id],
    );
    response.json({ blocked: true, changed: rows.length > 0 });
});
router.delete('/blocks/:id', requireRole('student'), async (request, response) => {
    await database.query('delete from roomflare.blocks where blocker_id=$1 and blocked_id::text=$2', [
        request.user.id,
        request.params.id,
    ]);
    response.json({ blocked: false });
});
export default router;
