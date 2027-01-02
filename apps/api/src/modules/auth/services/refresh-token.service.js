import {
    createHash,
    randomBytes,
    timingSafeEqual
} from "node:crypto";

const REFRESH_TOKEN_BYTES = 32;
const HASH_ENCODING = "hex";
const HASH_LENGTH = 64;

/**
 * Generates a cryptographically secure refresh token.
 * Returns a 256-bit random token in base64url format.
 */
export const generateRefreshToken = () => {
    return randomBytes(REFRESH_TOKEN_BYTES).toString("base64url");
};

/**
 * Creates a SHA-256 hash of the refresh token.
 * Only this hash will bw stored in the database.
 */
export const hashRefreshToken = (token) => {
    if (
        typeof token !== "string" ||
        token.length === 0
    ) {
        throw new TypeError("A valid refresh token is required.");
    }

    return createHash("sha256")
        .update(token, "utf8")
        .digest(HASH_ENCODING);
};

/**
 * Verifies a refresh token against its stored hasj.
 * Uses constant-time comparision to reduce timing attacks.
 */
export const verifyRefreshToken = (token, storedHash) => {
    if (
        typeof token !== "string" ||
        token.length === 0 ||
        typeof storedHash !== "string" ||
        storedHash.length !== HASH_LENGTH ||
        !/^[a-fA-F0-9]{64}$/.test(storedHash)
    ) {
        return false;
    }

    const computedHash = Buffer.from(
        hashRefreshToken(token),
        HASH_ENCODING,
    );

    const expectedHash = Buffer.from(
        storedHash,
        HASH_ENCODING,
    );

    return timingSafeEqual(computedHash, expectedHash);
};
