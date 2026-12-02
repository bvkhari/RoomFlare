import { Router } from 'express';
import { database } from '../../shared/database.js';
import { signedIn, requireRole } from '../../shared/auth.js';
import { blocked } from '../../shared/visibility.js';

// Chats open only after a match (see features/matches).
const router = Router();
router.use(signedIn, requireRole('student'));
const memberRooms = `select c.*, l.title, l.owner_id, p.name as seeker, owner.name as poster,
    ${blocked('c.tenant_id', 'l.owner_id')} as blocked,
    exists (select 1 from roomflare.blocks b where b.blocker_id=$1
        and b.blocked_id = case when $1=c.tenant_id then l.owner_id else c.tenant_id end) as blocked_by_me
    from roomflare.conversations c join roomflare.listings l on l.id=c.listing_id
    join roomflare.profiles p on p.id=c.tenant_id join roomflare.profiles owner on owner.id=l.owner_id
    where $1 in (c.tenant_id,l.owner_id)`;
router.get('/', async (request, response) => {
    const { rows } = await database.query(memberRooms + ' order by c.id desc', [request.user.id]);
    response.json(rows);
});
router.use('/:id', async (request, response, next) => {
    const id = Number(request.params.id);
    if (!Number.isSafeInteger(id))
        return response.status(404).json({ error: 'Conversation not found.' });
    const { rows } = await database.query(memberRooms + ' and c.id=$2', [request.user.id, id]);
    if (!rows.length) return response.status(404).json({ error: 'Conversation not found.' });
    request.conversation = rows[0];
    next();
});
router.get('/:id', async (request, response) => {
    const { rows } = await database.query(
        `select m.*, p.name from roomflare.messages m join roomflare.profiles p
        on p.id=m.sender_id where conversation_id=$1 order by m.id`,
        [request.conversation.id],
    );
    const other =
        request.user.id === request.conversation.tenant_id
            ? request.conversation.owner_id
            : request.conversation.tenant_id;
    response.json({ ...request.conversation, other_id: other, messages: rows });
});
router.post('/:id', async (request, response) => {
    if (request.conversation.blocked)
        return response.status(403).json({ error: 'This chat is closed because of a block.' });
    const body = String(request.body.message || '').trim();
    if (!body || body.length > 1500)
        return response.status(400).json({ error: 'Enter a message of 1–1500 characters.' });
    await database.query(
        'insert into roomflare.messages (conversation_id,sender_id,body) values ($1,$2,$3)',
        [request.conversation.id, request.user.id, body],
    );
    response.status(201).json({ sent: true });
});
export default router;
