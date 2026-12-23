// True when every typed word is somewhere in the texts. Capital letters do not matter.
export function matchesWords(typed, texts) {
    const all = texts.join(' ').toLowerCase();
    return (typed || '')
        .toLowerCase()
        .split(/\s+/)
        .every((word) => all.includes(word));
}
