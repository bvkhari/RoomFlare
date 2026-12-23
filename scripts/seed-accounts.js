import { createClient } from '@supabase/supabase-js';
import { database } from '../apps/api/src/shared/database.js';
import { demoAccounts, demoEmail, demoPassword } from './demo-accounts.js';

const admin = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
});
for (const account of demoAccounts) {
    const email = demoEmail(account.alias);
    const existing = await database.query('select id from auth.users where email = $1', [email]);
    let id = existing.rows[0]?.id;
    if (!id) {
        const { data, error } = await admin.auth.admin.createUser({
            email,
            password: demoPassword,
            email_confirm: true,
        });
        if (error) throw error;
        id = data.user.id;
    }
    await database.query(
        `insert into roomflare.profiles (id, name, role, gender) values ($1,$2,$3,$4)
        on conflict (id) do update set name=excluded.name, role=excluded.role, gender=excluded.gender`,
        [id, account.name, account.role, account.gender],
    );
}
await database.end();
