import React from 'react';
import { api } from '../../shared/api.js';
import ConfirmButton from './ConfirmButton.jsx';

// "post" is { listingId } for a room or { personId } for a person.
export default function DeletePost({ post, onDeleted }) {
    const path = post.personId ? '/admin/people/' + post.personId : '/admin/rooms/' + post.listingId;
    async function remove() {
        await api(path, { method: 'DELETE' });
        onDeleted();
    }
    return (
        <ConfirmButton
            label="Delete post"
            title="Delete this post?"
            text="The post and the chats about it will be gone for good. You cannot undo this."
            onConfirm={remove}
        />
    );
}
