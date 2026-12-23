import { campuses, genders } from '../../shared/choices.js';
import { cleanChoices, cleanDate, cleanRent, cleanText } from '../../shared/input.js';

// The form and the server both use this list, so they always agree.
export const habitChoices = [
    'Non-smoker',
    'Quiet at night',
    'Early riser',
    'Night owl',
    'Tidy',
    'Cooks at home',
    'Has a pet',
    'Often has visitors',
];

// Tidy a post about yourself. Returns null when something is missing or wrong.
export function cleanPerson(body) {
    const person = {
        as_roommate: body?.as_roommate === true,
        as_tenant: body?.as_tenant === true,
        intro: cleanText(body?.intro),
        max_rent: cleanRent(body?.max_rent),
        area: body?.area || '',
        move_in: cleanDate(body?.move_in),
        housemates: body?.housemates,
        habits: cleanChoices(body?.habits, habitChoices),
        published: body?.published !== false,
    };
    const good =
        (person.as_roommate || person.as_tenant) &&
        person.intro &&
        person.intro.length <= 500 &&
        person.max_rent &&
        person.move_in &&
        ['', ...campuses].includes(person.area) &&
        genders.includes(person.housemates);
    return good ? person : null;
}
