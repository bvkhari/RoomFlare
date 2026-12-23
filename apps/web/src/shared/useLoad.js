import { useEffect, useRef, useState } from 'react';
import { api } from './api.js';

export function useLoad(path, revision = 0) {
    const [result, setResult] = useState({ data: null, error: '', loading: true });
    const lastPath = useRef(path);
    useEffect(() => {
        let active = true;
        // Keep showing the old data while refreshing the same page, so the screen does not flash.
        if (lastPath.current !== path) {
            lastPath.current = path;
            setResult({ data: null, error: '', loading: true });
        }
        api(path)
            .then((data) => {
                if (active) setResult({ data, error: '', loading: false });
            })
            .catch((error) => {
                if (active) setResult({ data: null, error: error.message, loading: false });
            });
        return () => {
            active = false;
        };
    }, [path, revision]);
    return result;
}
