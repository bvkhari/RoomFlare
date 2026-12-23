import { database } from '../../shared/database.js';
import { cleanSignUp, signUpProblems } from './rules.js';

// Supabase only sends about 2 confirmation emails an hour, and only to its own team, so
// asking for one would block sign-ups. The account is made here and is ready to use at once.
// This means RoomFlare does not check that the email belongs to the person.
// Every value is passed as $1, $2 and so on, which stops SQL injection. The password is
// stored only as a bcrypt hash, and the role is always 'member'.
const createAccount = `
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
        confirmation_token, recovery_token, email_change, email_change_token_new)
    values ('00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated',
        $1, extensions.crypt($2, extensions.gen_salt('bf', 10)), now(),
        '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '')
    returning id, email`;

export async function signUp(request, response) {
    const details = cleanSignUp(request.body);
    const problems = signUpProblems(details);
    if (Object.keys(problems).length)
        return response.status(400).json({ error: 'Please fix the marked fields.', problems });
    const connection = await database.connect();
    try {
        await connection.query('begin');
        const { rows } = await connection.query(createAccount, [details.email, details.password]);
        const { id, email } = rows[0];
        await connection.query(
            `insert into auth.identities (provider_id, user_id, identity_data, provider, created_at, updated_at)
            values ($1::text, $1::uuid, jsonb_build_object('sub', $1::text, 'email', $2::text, 'email_verified', false,
                'phone_verified', false), 'email', now(), now())`,
            [id, email],
        );
        await connection.query(
            "insert into roomflare.profiles (id, name, gender, role) values ($1, $2, $3, 'member')",
            [id, details.name, details.gender],
        );
        await connection.query('commit');
        response.status(201).json({ created: true });
    } catch (error) {
        await connection.query('rollback');
        if (error.code !== '23505') throw error;
        const message = 'This email already has an account. Sign in instead.';
        response.status(409).json({ error: message, problems: { email: message } });
    } finally {
        connection.release();
    }
}
