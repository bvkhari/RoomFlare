import { Router } from 'express';
import { database } from '../../shared/database.js';
import { signedIn, requireRole } from '../../shared/auth.js';
import { wholeNumberId } from '../../shared/input.js';
import { firstName, visiblePerson } from '../../shared/visibility.js';
import { cleanPerson } from './rules.js';

// Posts that people make about themselves. Everyone can browse them without an account.
const router = Router();
router.param('id', wholeNumberId);
const publicPeople = `select pe.*, ${firstName('p')} as name, p.gender from roomflare.people pe
    join roomflare.profiles p on p.id=pe.owner_id where ${visiblePerson}`;

router.get('/', async (request, response) => {
    const { rows } = await database.query(publicPeople + ' order by pe.id desc');
    response.json(rows);
});

// Your own post. There is one for each person, and only its owner can change it.
router.get('/mine', signedIn, requireRole('member'), async (request, response) => {
    const { rows } = await database.query(
        `select pe.*, (select count(*)::int from roomflare.reports r
            where r.person_id=pe.id and r.status='open') as open_reports
        from roomflare.people pe where pe.owner_id=$1`,
        [request.user.id],
    );
    response.json(rows[0] || null);
});
router.put('/mine', signedIn, requireRole('member'), async (request, response) => {
    const person = cleanPerson(request.body);
    if (!person)
        return response.status(400).json({
            error: 'Choose roommate, tenant or both, then fill in your intro, budget and move-in date.',
        });
    const { rows } = await database.query(
        `insert into roomflare.people
        (owner_id,as_roommate,as_tenant,intro,max_rent,area,move_in,housemates,habits,published)
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
        on conflict (owner_id) do update set as_roommate=excluded.as_roommate, as_tenant=excluded.as_tenant,
        intro=excluded.intro, max_rent=excluded.max_rent, area=excluded.area, move_in=excluded.move_in,
        housemates=excluded.housemates, habits=excluded.habits, published=excluded.published returning *`,
        [
            request.user.id,
            person.as_roommate,
            person.as_tenant,
            person.intro,
            person.max_rent,
            person.area,
            person.move_in,
            person.housemates,
            person.habits,
            person.published,
        ],
    );
    response.json(rows[0]);
});

router.get('/:id', async (request, response) => {
    const { rows } = await database.query(publicPeople + ' and pe.id=$1', [request.params.id]);
    if (!rows.length) return response.status(404).json({ error: 'Post not found.' });
    response.json(rows[0]);
});
export default router;
