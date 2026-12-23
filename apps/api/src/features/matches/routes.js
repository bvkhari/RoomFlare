import { Router } from 'express';
import { database } from '../../shared/database.js';
import { signedIn, requireRole } from '../../shared/auth.js';
import { visiblePost, blocked, firstName } from '../../shared/visibility.js';

// A match means both people agree to talk. One side says "Interested" (or the poster
// invites someone), the other side accepts, and only then does a chat open.
const router = Router();
router.use(signedIn, requireRole('member'));

const mine = `select i.*, l.title, l.owner_id, ${firstName('seeker')} as seeker, ${firstName('poster')} as poster,
    c.id as conversation_id from roomflare.interests i
    join roomflare.listings l on l.id=i.listing_id
    join roomflare.profiles seeker on seeker.id=i.student_id
    join roomflare.profiles poster on poster.id=l.owner_id
    left join roomflare.conversations c on c.listing_id=i.listing_id and c.tenant_id=i.student_id
    where $1 in (i.student_id, l.owner_id)`;

router.get('/', async (request, response) => {
    const { rows } = await database.query(mine + ' order by i.id desc', [request.user.id]);
    response.json(rows);
});

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
async function start(request, response, studentId) {
    if (!uuid.test(studentId) || !Number.isSafeInteger(Number(request.body.listingId)))
        return response.status(404).json({ error: 'This post is not available.' });
    const { rows } = await database.query(
        `insert into roomflare.interests (listing_id, student_id, started_by)
        select l.id, $2::uuid, $3::uuid from roomflare.listings l
        where l.id=$1 and ${visiblePost} and l.owner_id <> $2::uuid
        and ($3::uuid = $2::uuid or l.owner_id = $3::uuid)
        and exists (select 1 from roomflare.profiles s where s.id=$2::uuid and s.role='member')
        and not ${blocked('$2::uuid', 'l.owner_id')}
        on conflict (listing_id, student_id) do nothing returning *`,
        [request.body.listingId, studentId, request.user.id],
    );
    if (rows.length) return response.status(201).json(rows[0]);
    const existing = await database.query(mine + ' and i.listing_id=$2 and i.student_id=$3', [
        request.user.id,
        request.body.listingId,
        studentId,
    ]);
    const interest = existing.rows[0];
    if (!interest) return response.status(404).json({ error: 'This post is not available.' });
    // The other side already asked: saying yes now makes the match.
    if (interest.status === 'waiting' && interest.started_by !== request.user.id)
        return accept(request, response, interest.id);
    response.json(interest);
}

// Someone looking for a room says they are interested in a post.
router.post('/', (request, response) => start(request, response, request.user.id));

// A poster invites someone whose Room Flare fits their post.
router.post('/invite', (request, response) =>
    start(request, response, String(request.body.studentId || '')),
);

async function accept(request, response, id) {
    if (!Number.isSafeInteger(Number(id)))
        return response.status(404).json({ error: 'There is nothing here for you to accept.' });
    const connection = await database.connect();
    try {
        await connection.query('begin');
        const { rows } = await connection.query(
            `update roomflare.interests i set status='matched' from roomflare.listings l
            where l.id=i.listing_id and i.id=$1 and i.status='waiting' and i.started_by <> $2
            and $2 in (i.student_id, l.owner_id) and not ${blocked('i.student_id', 'l.owner_id')}
            returning i.*`,
            [id, request.user.id],
        );
        if (!rows.length) {
            await connection.query('rollback');
            return response.status(409).json({ error: 'There is nothing here for you to accept.' });
        }
        const chat = await connection.query(
            `insert into roomflare.conversations (listing_id, tenant_id) values ($1,$2)
            on conflict (listing_id, tenant_id) do update set listing_id=excluded.listing_id returning id`,
            [rows[0].listing_id, rows[0].student_id],
        );
        await connection.query('commit');
        response.json({ ...rows[0], conversation_id: chat.rows[0].id });
    } catch (error) {
        await connection.query('rollback');
        throw error;
    } finally {
        connection.release();
    }
}
router.post('/:id/accept', (request, response) => accept(request, response, request.params.id));
router.post('/:id/decline', async (request, response) => {
    if (!Number.isSafeInteger(Number(request.params.id)))
        return response.status(409).json({ error: 'There is nothing here to decline.' });
    const { rows } = await database.query(
        `update roomflare.interests i set status='declined' from roomflare.listings l
        where l.id=i.listing_id and i.id=$1 and i.status='waiting' and i.started_by <> $2
        and $2 in (i.student_id, l.owner_id) returning i.*`,
        [request.params.id, request.user.id],
    );
    if (!rows.length) return response.status(409).json({ error: 'There is nothing here to decline.' });
    response.json(rows[0]);
});
export default router;
