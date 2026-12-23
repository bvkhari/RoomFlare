import { Router } from 'express';
import { database } from '../../shared/database.js';
import { signedIn, requireRole } from '../../shared/auth.js';
import { isId, wholeNumberId } from '../../shared/input.js';
import { blocked, firstName, visiblePerson, visiblePost } from '../../shared/visibility.js';

// "I want you as a roommate" or "I want you as a tenant". The person who made the post
// says yes or no, and a chat opens only after a yes.
const router = Router();
router.use(signedIn, requireRole('member'));
router.param('id', wholeNumberId);

// Requests that I sent or got. The sender's own public posts help the other person decide.
router.get('/', async (request, response) => {
    const { rows } = await database.query(
        `select r.*, pe.owner_id, ${firstName('sender')} as sender, ${firstName('owner')} as owner,
        c.id as conversation_id,
        (select sp.id from roomflare.people sp where sp.owner_id=r.sender_id
            and sp.published and not sp.hidden) as sender_person_id,
        (select coalesce(json_agg(json_build_object('id', l.id, 'title', l.title) order by l.id), '[]')
            from roomflare.listings l where l.owner_id=r.sender_id and ${visiblePost}) as sender_rooms
        from roomflare.requests r
        join roomflare.people pe on pe.id=r.person_id
        join roomflare.profiles sender on sender.id=r.sender_id
        join roomflare.profiles owner on owner.id=pe.owner_id
        left join roomflare.conversations c on c.request_id=r.id
        where $1 in (r.sender_id, pe.owner_id) order by r.id desc`,
        [request.user.id],
    );
    response.json(rows);
});

// Until the other person answers, the sender can still change between roommate and tenant.
router.post('/', async (request, response) => {
    const { personId, wants } = request.body || {};
    if (!isId(personId) || !['roommate', 'tenant'].includes(wants))
        return response.status(400).json({ error: 'Choose roommate or tenant.' });
    const { rows } = await database.query(
        `insert into roomflare.requests (person_id, sender_id, wants)
        select pe.id, $2::uuid, $3::text from roomflare.people pe
        where pe.id=$1 and ${visiblePerson} and pe.owner_id <> $2::uuid
        and case when $3::text='roommate' then pe.as_roommate else pe.as_tenant end
        and not ${blocked('$2::uuid', 'pe.owner_id')}
        on conflict (person_id, sender_id) do update set wants=excluded.wants
        where requests.status='waiting' returning *`,
        [personId, request.user.id, wants],
    );
    if (!rows.length)
        return response.status(409).json({ error: 'You cannot send this request.' });
    response.status(201).json(rows[0]);
});

// Only the person who made the post can answer, and only once.
router.post('/:id/accept', async (request, response) => {
    const { rows } = await database.query(
        `with yes as (
            update roomflare.requests r set status='accepted' from roomflare.people pe
            where pe.id=r.person_id and r.id=$1 and pe.owner_id=$2 and r.status='waiting'
            and not ${blocked('r.sender_id', 'pe.owner_id')} returning r.id, r.sender_id)
        insert into roomflare.conversations (request_id, tenant_id)
        select id, sender_id from yes returning id as conversation_id`,
        [request.params.id, request.user.id],
    );
    if (!rows.length) return response.status(409).json({ error: 'There is nothing here to accept.' });
    response.json(rows[0]);
});
router.post('/:id/decline', async (request, response) => {
    const { rows } = await database.query(
        `update roomflare.requests r set status='declined' from roomflare.people pe
        where pe.id=r.person_id and r.id=$1 and pe.owner_id=$2 and r.status='waiting' returning r.id`,
        [request.params.id, request.user.id],
    );
    if (!rows.length) return response.status(409).json({ error: 'There is nothing here to decline.' });
    response.json({ declined: true });
});
export default router;
