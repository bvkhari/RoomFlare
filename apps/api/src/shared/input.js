// Small checks for values that people send. Every route uses these before the database.

// For router.param: an id must be a whole number that the database can hold.
export function wholeNumberId(request, response, next, value) {
    if (!isId(value)) return response.status(404).json({ error: 'Not found.' });
    next();
}
export function isId(value) {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 && id <= 2147483647;
}

export function cleanText(value) {
    return typeof value === 'string' ? value.trim() : '';
}

// Returns the date as 2027-01-31, or null when it is not a real date.
export function cleanDate(value) {
    const text = cleanText(value).slice(0, 10);
    if (!/^20\d\d-\d\d-\d\d$/.test(text)) return null;
    const date = new Date(text);
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text) ? text : null;
}

// Returns a rent in whole ringgit, or null.
export function cleanRent(value) {
    const rent = Number(value);
    return Number.isInteger(rent) && rent >= 1 && rent <= 100000 ? rent : null;
}

// Keep only the choices we offer.
export function cleanChoices(values, choices) {
    return Array.isArray(values) ? choices.filter((choice) => values.includes(choice)) : [];
}
