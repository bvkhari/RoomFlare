// True when an admin has banned the person who made the post.
export const ownerBanned = (post) => `exists (select 1 from roomflare.profiles o where o.id=${post}.owner_id and o.banned)`;

// A post that other people can see: shown by its poster, not filled, not hidden by an admin,
// and not from a banned person.
export const visiblePost = `l.published and not l.filled and not l.hidden and not ${ownerBanned('l')}`;

export const visiblePerson = `pe.published and not pe.hidden and not ${ownerBanned('pe')}`;

// Other people see only the first word of a name. Only an admin sees full names.
export function firstName(person) {
    return `split_part(${person}.name, ' ', 1)`;
}

// True when either person has blocked the other.
const blockedBetween = `exists (select 1 from roomflare.blocks b
    where (b.blocker_id = $A and b.blocked_id = $B) or (b.blocker_id = $B and b.blocked_id = $A))`;

export function blocked(first, second) {
    return blockedBetween.replaceAll('$A', first).replaceAll('$B', second);
}
