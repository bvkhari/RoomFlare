import React, { useState } from 'react';
import { authClient, currentUser } from './session.js';
import { api } from '../../shared/api.js';
import { demoAccounts, demoEmail, demoPassword } from '../../../../../scripts/demo-accounts.js';

export default function Account() {
    const user = currentUser();
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    async function choose(account) {
        setBusy(true);
        try {
            const client = await authClient();
            const { error } = await client.auth.signInWithPassword({
                email: demoEmail(account.alias),
                password: demoPassword,
            });
            if (error) throw error;
            const profile = await api('/accounts/me');
            sessionStorage.setItem('roomflare-profile', JSON.stringify(profile));
            window.location.assign('/');
        } catch (error) {
            setError(error.message);
            setBusy(false);
        }
    }
    async function signOut() {
        try {
            const client = await authClient();
            const { error } = await client.auth.signOut({ scope: 'local' });
            if (error) throw error;
            sessionStorage.removeItem('roomflare-profile');
            window.location.assign('/');
        } catch (error) {
            setError(error.message);
        }
    }
    return (
        <main className="shell">
            <section className="panel stack">
                <h1>Demo accounts</h1>
                <p>
                    {user
                        ? 'Signed in as ' +
                          user.name +
                          '. Switch roles to continue the walkthrough.'
                        : 'Choose a fictional account for the walkthrough.'}
                </p>
                <div className="actions">
                    {demoAccounts.map((account) => (
                        <button disabled={busy} key={account.alias} onClick={() => choose(account)}>
                            {account.name} · {account.role}
                        </button>
                    ))}
                </div>
                {user && (
                    <div>
                        <button onClick={signOut}>Sign out</button>
                    </div>
                )}
                {error && <p role="alert">{error}</p>}
            </section>
        </main>
    );
}
