// The living needs a student can ask for, and a poster can say their place offers.
export const lifestyleChoices = [
    'Non-smoking',
    'Quiet after 10 pm',
    'Cooking allowed',
    'Pets allowed',
];

// Decide whether a post fits a student's Room Flare. Every condition must hold:
// a room above the budget is never shown as a match, however it is boosted.
export function fitsFlare(listing, flare, student) {
    const reasons = whyNot(listing, flare, student);
    return reasons.length === 0;
}

export function whyNot(listing, flare, student) {
    const reasons = [];
    if (listing.rent > flare.max_rent) reasons.push('Over your budget');
    if (flare.area && listing.campus !== flare.area) reasons.push('Different area');
    if (day(listing.available_from) > day(flare.move_in)) reasons.push('Not free by your move-in date');
    if (listing.gender !== 'any' && listing.gender !== student.gender)
        reasons.push('For ' + listing.gender + ' students only');
    if (flare.housemates !== 'any' && listing.gender !== flare.housemates)
        reasons.push('Not a ' + flare.housemates + '-only home');
    const missing = (flare.needs || []).filter((need) => !(listing.lifestyle || []).includes(need));
    if (missing.length) reasons.push('Missing: ' + missing.join(', '));
    return reasons;
}

function day(value) {
    return new Date(value).toISOString().slice(0, 10);
}

// Boosted posts go first, then the cheapest.
export function sortMatches(listings, now = new Date()) {
    const boosted = (listing) =>
        Boolean(listing.boosted_until && new Date(listing.boosted_until) > now);
    return [...listings].sort((a, b) => boosted(b) - boosted(a) || a.rent - b.rent || a.id - b.id);
}
