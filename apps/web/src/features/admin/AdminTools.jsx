import React from 'react';
import { useNavigate } from 'react-router-dom';
import Stack from '@mui/material/Stack';
import DeletePost from './DeletePost.jsx';
import BanUser from './BanUser.jsx';

// What an admin can do on a post's own page. The post is gone afterwards, so go back to the list.
export default function AdminTools({ post, ownerId, ownerName, back }) {
    const navigate = useNavigate();
    const leave = () => navigate(back);
    return (
        <Stack direction="row" spacing={1}>
            <DeletePost post={post} onDeleted={leave} />
            {ownerId && <BanUser id={ownerId} name={ownerName} onBanned={leave} />}
        </Stack>
    );
}
