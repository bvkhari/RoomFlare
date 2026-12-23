// A post that other people can see: shown by its poster, not filled, not hidden by a moderator.
export const visiblePost = 'l.published and not l.filled and not l.hidden';

export const visiblePerson = 'pe.published and not pe.hidden';

// Other people see only the first word of a name. Only a moderator sees full names.
export function firstName(person) {
    return `split_part(${person}.name, ' ', 1)`;
}

// True when either person has blocked the other.
const blockedBetween = `exists (select 1 from roomflare.blocks b
    where (b.blocker_id = $A and b.blocked_id = $B) or (b.blocker_id = $B and b.blocked_id = $A))`;

export function blocked(first, second) {
    return blockedBetween.replaceAll('$A', first).replaceAll('$B', second);
}
