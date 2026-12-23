import { Router } from 'express';
import { database } from '../../shared/database.js';
import { signedIn, requireRole } from '../../shared/auth.js';
import { cleanText, wholeNumberId } from '../../shared/input.js';
import { blocked, firstName, visiblePost } from '../../shared/visibility.js';

// A chat about a room opens with the first message to its owner. A chat between people
// opens after a yes (see features/people/requests.js).
const router = Router();
router.use(signedIn, requireRole('member'));
router.param('id', wholeNumberId);

// tenant_id is the person who wrote first. owner_id is the person who made the post.
const myChats = `select c.id, c.listing_id, c.tenant_id, r.person_id, r.wants, l.title,
    coalesce(l.owner_id, pe.owner_id) as owner_id,
    ${firstName('starter')} as starter, ${firstName('owner')} as owner,
    ${blocked('c.tenant_id', 'owner.id')} as blocked,
    exists (select 1 from roomflare.blocks b where b.blocker_id=$1
        and b.blocked_id = case when $1=c.tenant_id then owner.id else c.tenant_id end) as blocked_by_me
    from roomflare.conversations c
    left join roomflare.listings l on l.id=c.listing_id
    left join roomflare.requests r on r.id=c.request_id
    left join roomflare.people pe on pe.id=r.person_id
    join roomflare.profiles starter on starter.id=c.tenant_id
    join roomflare.profiles owner on owner.id=coalesce(l.owner_id, pe.owner_id)
    where $1 in (c.tenant_id, owner.id)`;

function readMessage(request, response, next) {
    request.message = cleanText(request.body?.message);
    if (!request.message || request.message.length > 1500)
        return response.status(400).json({ error: 'Enter a message of 1–1500 characters.' });
    next();
}

router.get('/', async (request, response) => {
    const { rows } = await database.query(myChats + ' order by c.id desc', [request.user.id]);
    response.json(rows);
});

// Message the owner of a room straight away. This opens the chat, or uses the one you have.
router.post('/rooms/:id', readMessage, async (request, response) => {
    const { rows } = await database.query(
        `with chat as (
            insert into roomflare.conversations (listing_id, tenant_id)
            select l.id, $2::uuid from roomflare.listings l
            where l.id=$1 and ${visiblePost} and l.owner_id <> $2::uuid and not ${blocked('$2::uuid', 'l.owner_id')}
            on conflict (listing_id, tenant_id) do update set listing_id=excluded.listing_id returning id)
        insert into roomflare.messages (conversation_id, sender_id, body)
        select id, $2::uuid, $3 from chat returning conversation_id`,
        [request.params.id, request.user.id, request.message],
    );
    if (!rows.length) return response.status(409).json({ error: 'You cannot message this owner.' });
    response.status(201).json(rows[0]);
});

router.use('/:id', async (request, response, next) => {
    const { rows } = await database.query(myChats + ' and c.id=$2', [request.user.id, request.params.id]);
    if (!rows.length) return response.status(404).json({ error: 'Chat not found.' });
    request.chat = rows[0];
    next();
});
router.get('/:id', async (request, response) => {
    const { rows } = await database.query(
        `select m.*, ${firstName('p')} as name from roomflare.messages m join roomflare.profiles p
        on p.id=m.sender_id where m.conversation_id=$1 order by m.id`,
        [request.chat.id],
    );
    response.json({ ...request.chat, messages: rows });
});
router.post('/:id', readMessage, async (request, response) => {
    if (request.chat.blocked)
        return response.status(403).json({ error: 'This chat is closed because of a block.' });
    await database.query(
        'insert into roomflare.messages (conversation_id,sender_id,body) values ($1,$2,$3)',
        [request.chat.id, request.user.id, request.message],
    );
    response.status(201).json({ sent: true });
});
export default router;
