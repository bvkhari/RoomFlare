// The photos to show for a room. The sample posts have one ready-made picture instead.
export function roomPhotos(room) {
    if (room.photos?.length) return room.photos;
    return room.image ? [room.image] : [];
}
