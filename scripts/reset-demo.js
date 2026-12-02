import fs from 'node:fs/promises';
import { database } from '../apps/api/src/shared/database.js';
import { demoAccounts, demoEmail, universityEmail } from './demo-accounts.js';

const connection = await database.connect();
try {
    await connection.query('begin');
    const ids = {};
    for (const account of demoAccounts) {
        const { rows } = await connection.query('select id from auth.users where email=$1', [
            demoEmail(account.alias),
        ]);
        if (!rows.length) throw new Error('Run the account seed first.');
        ids[account.name] = rows[0].id;
        await connection.query(
            'update roomflare.profiles set name=$2, role=$3, gender=$4, university_email=$5 where id=$1',
            [rows[0].id, account.name, account.role, account.gender, universityEmail(account)],
        );
    }
    const people = Object.values(ids);
    await connection.query('lock table roomflare.listings in share row exclusive mode');
    await connection.query(
        await fs.readFile(new URL('../supabase/seed.sql', import.meta.url), 'utf8'),
    );
    await connection.query(
        await fs.readFile(new URL('./assign-demo-listings.sql', import.meta.url), 'utf8'),
    );
    const sample = 'listing_id between 1 and 6';
    for (const table of ['shortlists', 'conversations', 'viewings', 'interests', 'reports'])
        await connection.query('delete from roomflare.' + table + ' where ' + sample);
    await connection.query('delete from roomflare.flares where student_id=any($1::uuid[])', [people]);
    await connection.query(
        'delete from roomflare.blocks where blocker_id=any($1::uuid[]) or blocked_id=any($1::uuid[])',
        [people],
    );

    // Aina wants a quiet, non-smoking room near East Campus for up to RM300.
    // Amir needs the cheapest place he can find, anywhere in Desa Ilmu.
    await connection.query(
        `insert into roomflare.flares (student_id,max_rent,area,move_in,housemates,needs,note) values
        ($1,300,'UNIMAS East Campus',current_date+14,'any','{Non-smoking}','Second-year student, early riser.'),
        ($2,200,'',current_date+7,'any','{}','Happy to share a room.')`,
        [ids.Aina, ids.Amir],
    );
    // Aina already matched with Daniel's terrace house and they have started talking.
    await connection.query(
        `insert into roomflare.interests (listing_id,student_id,started_by,status) values
        (2,$1,$1,'matched'), (6,$1,$1,'waiting')`,
        [ids.Aina],
    );
    const { rows: chat } = await connection.query(
        'insert into roomflare.conversations (listing_id,tenant_id) values (2,$1) returning id',
        [ids.Aina],
    );
    await connection.query(
        `insert into roomflare.messages (conversation_id,sender_id,body,sent_at) values
        ($1,$2,'Hi! Is the room still free from next month?',now()-interval '2 hours'),
        ($1,$3,'Yes it is. Come and see it this weekend if you like.',now()-interval '1 hour')`,
        [chat[0].id, ids.Aina, ids.Daniel],
    );
    // Daniel paid for a pretend FlareBoost on the terrace house.
    await connection.query(
        "update roomflare.listings set boosted_until=now()+interval '7 days' where id=2",
    );
    // Amir thinks the loft photos look different from the real room.
    await connection.query(
        "insert into roomflare.reports (listing_id,reporter_id,reason) values (3,$1,'Photos do not match the room')",
        [ids.Amir],
    );
    await connection.query('commit');
    console.log('Restored the demo Room Flares, matches, chat, boost and report.');
} catch (error) {
    await connection.query('rollback');
    throw error;
} finally {
    connection.release();
    await database.end();
}
