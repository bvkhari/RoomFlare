import { useState } from 'react';

export function useAction() {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    async function act(callback) {
        if (busy) return;
        setBusy(true);
        setError('');
        try {
            await callback();
        } catch (error) {
            setError(error.message);
        } finally {
            setBusy(false);
        }
    }
    return { busy, error, act };
}
