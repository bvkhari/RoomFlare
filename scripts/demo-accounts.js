export const demoAccounts = [
    { alias: 'tenant', name: 'Aina', role: 'tenant' },
    { alias: 'landlord', name: 'Daniel', role: 'landlord' },
    { alias: 'reviewer', name: 'Mei', role: 'reviewer' },
    { alias: 'tenant-two', name: 'Amir', role: 'tenant' },
    { alias: 'landlord-two', name: 'Priya', role: 'landlord' },
];
export const demoPassword = 'RoomFlare-Demo-Only-26';
export function demoEmail(alias) {
    return alias + '@roomflare.example.com';
}
