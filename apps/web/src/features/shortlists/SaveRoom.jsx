import React, { useState } from 'react';
import { Bookmark } from 'lucide-react';
import { api } from '../../shared/api.js';
import { useLoad } from '../../shared/useLoad.js';
import { useAction } from '../../shared/useAction.js';

export default function SaveRoom({ id }) {
    const [revision, reload] = useState(0);
    const { data, error } = useLoad('/shortlists', revision);
    const action = useAction();
    const saved = data?.some((room) => room.id === id);
    async function toggle() {
        await api('/shortlists/' + id, { method: saved ? 'DELETE' : 'PUT' });
        reload(revision + 1);
    }
    return (
        <div>
            <button disabled={!data || action.busy} onClick={() => action.act(toggle)}>
                <Bookmark size={16} />
                {saved ? 'Remove from saved' : 'Save room'}
            </button>
            {(error || action.error) && <p role="alert">{error || action.error}</p>}
        </div>
    );
}
