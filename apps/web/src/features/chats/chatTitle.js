// What a chat is about, seen by the person who is signed in.
export function chatTitle(chat, me) {
    if (chat.listing_id) return chat.title;
    return chat.owner_id === me.id ? 'You as a ' + chat.wants : chat.owner + ' as a ' + chat.wants;
}
export function otherName(chat, me) {
    return chat.owner_id === me.id ? chat.starter : chat.owner;
}
