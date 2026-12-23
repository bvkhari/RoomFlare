import { matchesWords } from '../../shared/matchesWords.js';

export function filterRooms(rooms, filters) {
    const found = rooms.filter(
        (room) =>
            matchesWords(filters.words, [
                room.title,
                room.area,
                room.campus,
                room.transit,
                room.room_type,
                room.facilities,
                room.rules,
            ]) &&
            (!filters.kind || room.kind === filters.kind) &&
            (!filters.campus || room.campus === filters.campus) &&
            (!filters.type || room.room_type === filters.type) &&
            (!filters.budget || room.rent <= Number(filters.budget)),
    );
    // The newest posts have the highest ids.
    return found.sort((a, b) => (filters.sort === 'cheapest' ? a.rent - b.rent : 0) || b.id - a.id);
}
