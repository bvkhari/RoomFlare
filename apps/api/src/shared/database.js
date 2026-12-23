import pg from 'pg';
import { readFileSync } from 'node:fs';

// Give dates back as plain text (2027-01-31), so a time zone can never move them by a day.
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);

const url = new URL(process.env.DATABASE_URL);
url.searchParams.delete('sslmode');
export const database = new pg.Pool({
    connectionString: url.toString(),
    ssl: { ca: readFileSync(new URL('./supabase-ca.crt', import.meta.url), 'utf8') },
    max: 5,
    keepAlive: true,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
});
