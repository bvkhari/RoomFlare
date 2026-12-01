import { useEffect, useState } from 'react';
import { api } from './api.js';

export function useLoad(path, revision = 0) {
    const [result, setResult] = useState({ data: null, error: '' });
    useEffect(() => {
        let active = true;
        setResult({ data: null, error: '' });
        api(path)
            .then((data) => {
                if (active) setResult({ data, error: '' });
            })
            .catch((error) => {
                if (active) setResult({ data: null, error: error.message });
            });
        return () => {
            active = false;
        };
    }, [path, revision]);
    return result;
}
