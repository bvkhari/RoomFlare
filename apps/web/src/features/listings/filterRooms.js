export function filterRooms(rooms, filters) {
    return rooms.filter(
        (room) =>
            (!filters.campus || room.campus === filters.campus) &&
            (!filters.transit || room.transit === filters.transit) &&
            (!filters.budget || room.rent <= Number(filters.budget)) &&
            (!filters.type || room.room_type === filters.type),
    );
}
