// The page to open after signing in, from "?next=/people". Only pages of this site are
// allowed, so a bad link cannot send people to another website.
export function nextPage(search, origin) {
    try {
        const page = new URL(new URLSearchParams(search).get('next') || '/', origin);
        return page.origin === origin ? page.href : origin + '/';
    } catch {
        return origin + '/';
    }
}
