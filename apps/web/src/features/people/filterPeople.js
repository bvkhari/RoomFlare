import { matchesWords } from '../../shared/matchesWords.js';

export function filterPeople(people, filters) {
    return people.filter(
        (person) =>
            matchesWords(filters.words, [person.name, person.intro, ...person.habits]) &&
            (!filters.wants || person['as_' + filters.wants]) &&
            // Someone who is happy to live anywhere fits every area.
            (!filters.area || !person.area || person.area === filters.area) &&
            (!filters.gender || person.gender === filters.gender) &&
            (!filters.budget || person.max_rent >= Number(filters.budget)),
    );
}
