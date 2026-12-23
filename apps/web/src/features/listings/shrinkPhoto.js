import { maxPhotoBytes } from '../../../../api/src/features/listings/rules.js';

const longestSide = 1600;
export const photoTypes = ['image/jpeg', 'image/png', 'image/webp'];

// Make a photo small enough to upload. Drawing it again as a new JPG also removes hidden
// details that phones save in photos, such as the place where it was taken.
export async function shrinkPhoto(file) {
    if (!photoTypes.includes(file.type)) throw new Error('Choose a JPG, PNG or WebP photo.');
    if (file.size > 15 * 1024 * 1024) throw new Error('Choose a photo smaller than 15 MB.');
    const picture = await createImageBitmap(file).catch(() => {
        throw new Error('This photo cannot be opened. Try another one.');
    });
    const scale = Math.min(1, longestSide / Math.max(picture.width, picture.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(picture.width * scale));
    canvas.height = Math.max(1, Math.round(picture.height * scale));
    const pen = canvas.getContext('2d');
    pen.fillStyle = 'white';
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.82, 0.6, 0.4]) {
        const photo = await new Promise((done) => canvas.toBlob(done, 'image/jpeg', quality));
        if (photo && photo.size <= maxPhotoBytes) return photo;
    }
    throw new Error('This photo is too big. Try another one.');
}
