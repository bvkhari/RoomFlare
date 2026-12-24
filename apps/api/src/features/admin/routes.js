import { Router } from 'express';
import { database } from '../../shared/database.js';
import { signedIn, requireRole } from '../../shared/auth.js';
import { wholeNumberId } from '../../shared/input.js';

// Only an admin can use anything in this file.
const router = Router();
router.use(signedIn, requireRole('admin'));
router.param('id', wholeNumberId);

// Deleting a post also deletes its photos, chats, viewings and reports. The database does
// that with "on delete cascade".
const deletePost = (table) => async (request, response) => {
    const { rowCount } = await database.query(`delete from roomflare.${table} where id=$1`, [request.params.id]);
    if (!rowCount) return response.status(404).json({ error: 'Post not found.' });
    response.json({ deleted: true });
};
router.delete('/rooms/:id', deletePost('listings'));
router.delete('/people/:id', deletePost('people'));

router.get('/users', async (request, response) => {
    const { rows } = await database.query(
        `select p.id, p.name, u.email, p.banned,
        (select count(*)::int from roomflare.listings l where l.owner_id=p.id)
            + (select count(*)::int from roomflare.people pe where pe.owner_id=p.id) as posts
        from roomflare.profiles p join auth.users u on u.id=p.id
        where p.role='member' order by p.name, u.email`,
    );
    response.json(rows);
});

// Banning keeps the person's posts but hides them, so removing the ban brings them back.
// An admin cannot be banned, so nobody can lock every admin out.
const setBan = (banned) => async (request, response) => {
    const { rowCount } = await database.query(
        "update roomflare.profiles set banned=$1 where id::text=$2 and role='member'",
        [banned, request.params.userId],
    );
    if (!rowCount) return response.status(404).json({ error: 'User not found.' });
    response.json({ banned });
};
router.put('/bans/:userId', setBan(true));
router.delete('/bans/:userId', setBan(false));
export default router;
