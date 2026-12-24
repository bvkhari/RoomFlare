import express from 'express';
import { database } from '../../shared/database.js';
import { ownerBanned } from '../../shared/visibility.js';
import { maxPhotoBytes, maxPhotos, photoType } from './rules.js';

const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// The addresses of a room's uploaded photos, oldest first.
export const photoList = `array(select '/api/photos/' || ph.id from roomflare.photos ph
    where ph.listing_id=l.id order by ph.created_at, ph.id) as photos`;

export const readPhoto = express.raw({ type: () => true, limit: maxPhotoBytes });

// Only the owner of a post can add a photo to it.
export async function addPhoto(request, response) {
    const type = photoType(request.body);
    if (!type) return response.status(400).json({ error: 'Choose a JPG, PNG or WebP photo.' });
    const { rows: posts } = await database.query(
        `select (select count(*)::int from roomflare.photos ph where ph.listing_id=l.id) as photos
        from roomflare.listings l where l.id=$1 and l.owner_id=$2`,
        [request.params.id, request.user.id],
    );
    if (!posts.length) return response.status(404).json({ error: 'Post not found.' });
    if (posts[0].photos >= maxPhotos)
        return response.status(409).json({ error: 'A post can have up to ' + maxPhotos + ' photos.' });
    const { rows } = await database.query(
        'insert into roomflare.photos (listing_id, type, bytes) values ($1,$2,$3) returning id',
        [request.params.id, type, request.body],
    );
    response.status(201).json({ photo: '/api/photos/' + rows[0].id });
}

// Only the owner of a post can remove its photos.
export async function removePhoto(request, response) {
    const { rowCount } = await database.query(
        `delete from roomflare.photos ph using roomflare.listings l
        where l.id=ph.listing_id and l.id=$1 and l.owner_id=$2 and ph.id::text=$3`,
        [request.params.id, request.user.id, request.params.photoId],
    );
    response.json({ removed: rowCount });
}

// Anyone can see a photo, unless an admin has hidden the post or banned its owner.
export async function showPhoto(request, response) {
    const { photoId } = request.params;
    const { rows } = uuid.test(photoId)
        ? await database.query(
              `select ph.type, ph.bytes from roomflare.photos ph join roomflare.listings l
              on l.id=ph.listing_id where ph.id=$1 and not l.hidden and not ${ownerBanned('l')}`,
              [photoId],
          )
        : { rows: [] };
    if (!rows.length) return response.status(404).json({ error: 'Photo not found.' });
    response
        .set({
            'Content-Type': rows[0].type,
            // Never let a browser treat an uploaded file as a web page.
            'X-Content-Type-Options': 'nosniff',
            'Content-Security-Policy': "default-src 'none'",
            'Cache-Control': 'public, max-age=86400, s-maxage=86400',
        })
        .send(rows[0].bytes);
}
