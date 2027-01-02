import argon2 from "argon2";

const ARGON2_OPTIONS = Object.freeze({
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
});

export const hashPassword = async (password) => {
    if (typeof password !== "string" || password.length === 0) {
        throw new TypeError("Password must be a non-empty string.");
    }

    return argon2.hash(password, ARGON2_OPTIONS);
};

export const verifyPassword = async (password, passwordHash) => {
    if (
        typeof password !== "string" ||
        typeof passwordHash !== "string" ||
        password.length === 0 ||
        passwordHash.length === 0
    ) {
        return false;
    }

    try {
        return await argon2.verify(passwordHash, password);
    } catch {
        return false;
    }
};

export const passwordNeedsRehash = (passwordHash) => {
    return argon2.needsRehash(passwordHash, ARGON2_OPTIONS);
};
