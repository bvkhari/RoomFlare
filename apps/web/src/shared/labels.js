export const kindLabels = { room: 'For rent', sublet: 'Sublet' };
export const genderLabels = { any: 'Anyone', female: 'Female only', male: 'Male only' };
export const personGender = { female: 'Female', male: 'Male' };
export const areaChoices = [
    ['', 'Anywhere in Desa Ilmu'],
    ['UNIMAS East Campus', 'Near UNIMAS East Campus'],
    ['UNIMAS West Campus', 'Near UNIMAS West Campus'],
];
export function areaLabel(area) {
    return areaChoices.find(([value]) => value === area)?.[1] || area;
}
export function showDate(value) {
    return new Date(value).toLocaleDateString('en-MY', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}
