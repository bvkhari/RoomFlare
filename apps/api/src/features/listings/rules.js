import { campuses, genders } from '../../shared/choices.js';
import { cleanChoices, cleanDate, cleanRent, cleanText } from '../../shared/input.js';

// The form and the server both use these lists, so they always agree.
export const kinds = ['room', 'sublet'];
export const roomTypes = ['Private room', 'Studio', 'Shared room', 'Whole house'];
export const lifestyleChoices = [
    'Non-smoking',
    'Quiet after 10 pm',
    'Cooking allowed',
    'Pets allowed',
];
export const maxPhotos = 6;
export const maxPhotoBytes = 1024 * 1024;

// Tidy a room post. Returns null when something is missing or wrong.
export function cleanRoom(body) {
    const room = {
        title: cleanText(body?.title),
        area: cleanText(body?.area),
        campus: body?.campus,
        transit: cleanText(body?.transit),
        room_type: body?.room_type,
        facilities: cleanText(body?.facilities),
        rules: cleanText(body?.rules),
        rent: cleanRent(body?.rent),
        kind: body?.kind,
        gender: body?.gender,
        available_from: cleanDate(body?.available_from),
        lifestyle: cleanChoices(body?.lifestyle, lifestyleChoices),
        published: body?.published !== false,
    };
    const texts = [room.title, room.area, room.transit, room.facilities, room.rules];
    const good =
        texts.every((text) => text && text.length <= 500) &&
        room.rent &&
        room.available_from &&
        campuses.includes(room.campus) &&
        roomTypes.includes(room.room_type) &&
        kinds.includes(room.kind) &&
        genders.includes(room.gender);
    return good ? room : null;
}

// Look at the first bytes of a file to see what it really is. The name and the type that a
// browser sends can be faked, so they are never trusted.
export function photoType(bytes) {
    if (!Buffer.isBuffer(bytes)) return null;
    const starts = (hex, from = 0) => bytes.subarray(from).toString('hex', 0, hex.length / 2) === hex;
    if (starts('ffd8ff')) return 'image/jpeg';
    if (starts('89504e470d0a1a0a')) return 'image/png';
    if (starts('52494646') && starts('57454250', 8)) return 'image/webp';
    return null;
}
