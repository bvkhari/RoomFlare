// The aliases are the sign-in names of the demo accounts and must not change.
export const demoAccounts = [
    { alias: 'tenant', name: 'Aina', role: 'member', gender: 'female', note: 'looking for a room' },
    { alias: 'landlord', name: 'Daniel', role: 'member', gender: 'male', note: 'posts rooms' },
    { alias: 'tenant-two', name: 'Amir', role: 'member', gender: 'male', note: 'looking for a room' },
    { alias: 'landlord-two', name: 'Priya', role: 'member', gender: 'female', note: 'posts rooms' },
    { alias: 'reviewer', name: 'Mei', role: 'moderator', gender: 'female', note: 'moderator' },
];
export const demoPassword = 'RoomFlare-Demo-Only-26';
export function demoEmail(alias) {
    return alias + '@roomflare.example.com';
}
