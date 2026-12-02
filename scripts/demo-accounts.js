// The aliases are the sign-in names of the demo accounts and must not change.
export const demoAccounts = [
    { alias: 'tenant', name: 'Aina', role: 'student', gender: 'female', note: 'looking for a room' },
    { alias: 'landlord', name: 'Daniel', role: 'student', gender: 'male', note: 'posts rooms' },
    { alias: 'tenant-two', name: 'Amir', role: 'student', gender: 'male', note: 'looking for a room' },
    { alias: 'landlord-two', name: 'Priya', role: 'student', gender: 'female', note: 'posts rooms' },
    { alias: 'reviewer', name: 'Mei', role: 'moderator', gender: 'female', note: 'moderator' },
];
export const demoPassword = 'RoomFlare-Demo-Only-26';
export function demoEmail(alias) {
    return alias + '@roomflare.example.com';
}
// Made-up university addresses shown on profiles. They are not real inboxes.
export function universityEmail(account) {
    return account.name.toLowerCase() + '@student.unimas.example';
}
