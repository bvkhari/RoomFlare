export const kindLabels = {
    room: 'Room for rent',
    sublet: 'Allowed sublet',
    housemate: 'Housemate wanted',
};
export const genderLabels = {
    any: 'Any student',
    female: 'Female students only',
    male: 'Male students only',
};
export const areaChoices = [
    ['', 'Anywhere in Desa Ilmu'],
    ['UNIMAS East Campus', 'Near UNIMAS East Campus'],
    ['UNIMAS West Campus', 'Near UNIMAS West Campus'],
];
export function showDate(value) {
    return new Date(value).toLocaleDateString('en-MY', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}
export function interestLabel(item) {
    if (!item.interest) return '';
    if (item.interest === 'matched') return 'Matched';
    if (item.interest === 'declined') return 'Declined';
    return item.started_by_me ? 'Waiting for a reply' : 'Wants to talk to you';
}
