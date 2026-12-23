// The sign-up rules. The form and the server both use this file, so they always agree.
export const signUpRules = {
    name: {
        test: (value) => value.length <= 80 && /^[A-Za-z]+( [A-Za-z]+)*$/.test(value),
        message: 'Use letters only, with one space between names.',
    },
    email: {
        test: (value) => value.length <= 254 && /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>".]+$/.test(value),
        message: 'Enter a full email address, like name@gmail.com.',
    },
    gender: {
        test: (value) => ['female', 'male'].includes(value),
        message: 'Choose one.',
    },
    password: {
        test: (value) => /^(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9])\S{6,8}$/.test(value),
        message: 'Use 6 to 8 characters with a capital letter, a number and a symbol. No spaces.',
    },
};

// Tidy what was typed. Anything else that was sent, such as a role, is dropped here.
export function cleanSignUp(body) {
    const text = (value) => (typeof value === 'string' ? value : '');
    return {
        name: text(body?.name).trim(),
        email: text(body?.email).trim().toLowerCase(),
        gender: text(body?.gender),
        password: text(body?.password),
    };
}

// Returns a message for each field that breaks its rule. An empty object means all is well.
export function signUpProblems(details) {
    return Object.fromEntries(
        Object.entries(signUpRules)
            .filter(([field, rule]) => !rule.test(details[field]))
            .map(([field, rule]) => [field, rule.message]),
    );
}
