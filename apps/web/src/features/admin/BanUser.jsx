import React from 'react';
import { api } from '../../shared/api.js';
import ConfirmButton from './ConfirmButton.jsx';

export default function BanUser({ id, name, onBanned, ...button }) {
    async function ban() {
        await api('/admin/bans/' + id, { method: 'PUT' });
        onBanned();
    }
    return (
        <ConfirmButton
            {...button}
            label="Ban user"
            title={'Ban ' + name + '?'}
            text="They cannot use their account, and nobody can see their posts. You can remove the ban on the Users page."
            onConfirm={ban}
        />
    );
}
