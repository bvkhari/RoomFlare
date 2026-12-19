import pg from 'pg';
import { readFileSync } from 'node:fs';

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
