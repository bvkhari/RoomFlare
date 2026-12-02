import { Router } from 'express';
import { database } from '../../shared/database.js';
import { signedIn, requireRole } from '../../shared/auth.js';
import { blocked } from '../../shared/visibility.js';
import { fitsFlare, lifestyleChoices } from '../flares/match.js';

const router = Router();
router.use(signedIn, requireRole('student'));
router.get('/', async (request, response) => {
    const { rows } = await database.query(
        `select l.*, coalesce(l.boosted_until > now(), false) as boosted,
        (select count(*)::int from roomflare.reports r where r.listing_id=l.id and r.status='open') as open_reports
        from roomflare.listings l where owner_id = $1 order by id`,
        [request.user.id],
    );
    response.json(rows);
});

const kinds = ['room', 'sublet', 'housemate'];
const genders = ['any', 'female', 'male'];
async function save(request, response) {
    const body = request.body;
    const fields = ['title', 'area', 'campus', 'transit', 'room_type', 'facilities', 'rules'];
    const values = fields.map((key) => String(body[key] || '').trim());
    const rent = Number(body.rent);
    const from = new Date(body.available_from);
    const lifestyle = Array.isArray(body.lifestyle)
        ? lifestyleChoices.filter((choice) => body.lifestyle.includes(choice))
        : [];
    if (
        values.some((value) => !value || value.length > 500) ||
        !Number.isSafeInteger(rent) ||
        rent < 1 ||
        rent > 100000 ||
        !kinds.includes(body.kind) ||
        !genders.includes(body.gender) ||
        !Number.isFinite(from.getTime())
    ) {
        return response
            .status(400)
            .json({ error: 'Fill in every field and enter a positive monthly rent.' });
    }
    values.push(
        rent,
        body.kind,
        body.gender,
        from.toISOString().slice(0, 10),
        lifestyle,
        body.published !== false,
        request.user.id,
    );
    let sql = `insert into roomflare.listings
        (title,area,campus,transit,room_type,facilities,rules,rent,kind,gender,available_from,lifestyle,published,owner_id,image)
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'/rooms/park.jpg') returning *`;
    if (request.params.id) {
        sql = `update roomflare.listings set title=$1,area=$2,campus=$3,transit=$4,room_type=$5,facilities=$6,
            rules=$7,rent=$8,kind=$9,gender=$10,available_from=$11,lifestyle=$12,published=$13
            where owner_id=$14 and id=$15 returning *`;
        values.push(request.params.id);
    }
    const { rows } = await database.query(sql, values);
    if (!rows.length) return response.status(404).json({ error: 'Post not found.' });
    response.json(rows[0]);
}
router.post('/', save);
router.put('/:id', save);

// Close a post once the room is taken, or open it again.
router.post('/:id/filled', async (request, response) => {
    const { rows } = await database.query(
        'update roomflare.listings set filled=$1 where owner_id=$2 and id=$3 returning *',
        [request.body.filled !== false, request.user.id, request.params.id],
    );
    if (!rows.length) return response.status(404).json({ error: 'Post not found.' });
    response.json(rows[0]);
});

// FlareBoost: a pretend RM10 purchase that highlights a post for seven days.
router.post('/:id/boost', async (request, response) => {
    const { rows } = await database.query(
        `update roomflare.listings set boosted_until=greatest(coalesce(boosted_until,now()),now()) + interval '7 days'
        where owner_id=$1 and id=$2 and not hidden returning boosted_until`,
        [request.user.id, request.params.id],
    );
    if (!rows.length) return response.status(404).json({ error: 'Post not found.' });
    response.json(rows[0]);
});

// Students whose Room Flare fits this post, so the poster can invite them.
router.get('/:id/fits', async (request, response) => {
    const { rows: posts } = await database.query(
        'select * from roomflare.listings where owner_id=$1 and id=$2',
        [request.user.id, request.params.id],
    );
    if (!posts.length) return response.status(404).json({ error: 'Post not found.' });
    const { rows } = await database.query(
        `select f.*, p.name, p.gender, i.status as interest, i.id as interest_id,
        i.started_by = $1 as started_by_me from roomflare.flares f
        join roomflare.profiles p on p.id=f.student_id
        left join roomflare.interests i on i.listing_id=$2 and i.student_id=f.student_id
        where f.student_id <> $1 and not ${blocked('$1', 'f.student_id')}`,
        [request.user.id, posts[0].id],
    );
    response.json(
        rows
            .filter((flare) => fitsFlare(posts[0], flare, flare))
            .map(({ student_id, name, max_rent, move_in, needs, note, interest, interest_id, started_by_me }) => ({
                student_id,
                name,
                max_rent,
                move_in,
                needs,
                note,
                interest,
                interest_id,
                started_by_me,
            })),
    );
});
export default router;
