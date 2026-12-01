import fs from 'node:fs/promises';
import { database } from '../apps/api/src/shared/database.js';
import { demoEmail } from './demo-accounts.js';

const connection = await database.connect();
try {
    await connection.query('begin');
    const { rows } = await connection.query('select id from auth.users where email=$1', [
        demoEmail('tenant'),
    ]);
    if (!rows.length) throw new Error('Run the account seed first.');
    const tenantId = rows[0].id;
    await connection.query('lock table roomflare.listings in share row exclusive mode');
    await connection.query(
        await fs.readFile(new URL('../supabase/seed.sql', import.meta.url), 'utf8'),
    );
    await connection.query(
        await fs.readFile(new URL('./assign-demo-listings.sql', import.meta.url), 'utf8'),
    );
    await connection.query(
        `update roomflare.profiles p set checked_at=case when u.email=$1 then now() else null end
        from auth.users u where p.id=u.id and u.email in ($1,$2)`,
        [demoEmail('landlord'), demoEmail('landlord-two')],
    );
    for (const table of ['shortlists', 'conversations', 'viewings']) {
        await connection.query(
            'delete from roomflare.' + table + ' where tenant_id=$1 and listing_id in (1,2,3)',
            [tenantId],
        );
    }
    await connection.query(
        `insert into roomflare.viewings (tenant_id,listing_id,scheduled_at,status,completed_at)
        values ($1,1,now()-interval '1 day','completed',now()), ($1,2,now()-interval '1 day','completed',now())`,
        [tenantId],
    );
    await connection.query('commit');
    console.log('Restored the release, refund and viewing scenarios.');
} catch (error) {
    await connection.query('rollback');
    throw error;
} finally {
    connection.release();
    await database.end();
}
