// The made-up sample profiles sign in with a username, such as "aina", and no email.
// The sign-in service only knows emails, so a name without an @ becomes a sample address.
export function signInEmail(typed) {
    const name = typed.trim().toLowerCase();
    return name.includes('@') ? name : name + '@example.com';
}
