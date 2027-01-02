import { describe, it, expect } from "vitest";

import {
    hashPassword,
    verifyPassword,
    passwordNeedsRehash,
} from "../src/modules/auth/services/password.service.js";

describe("Password Service", () => {
    const password = "Zentrix-Secure-Password-2027";

    describe("hashPassword()", () => {
        it("should generate an Argon2id password hash", async () => {
            const hash = await hashPassword(password);

            expect(hash).toMatch(/^\$argon2id\$/);
            expect(hash).not.toBe(password);
        });

        it("should generate a unique hash for the same password", async () => {
            const firstHash = await hashPassword(password);
            const secondHash = await hashPassword(password);

            expect(firstHash).not.toBe(secondHash);
        });

        it("should reject an empty password", async () => {
            await expect(hashPassword("")).rejects.toThrow(
                "Password must be a non-empty string.",
            );
        });

        it("should reject non-string passwords", async () => {
            await expect(hashPassword(null)).rejects.toThrow(TypeError);
        });
    });

    describe("verifyPassword()", () => {
        it("should verify the correct password", async () => {
            const hash = await hashPassword(password);

            await expect(
                verifyPassword(password, hash),
            ).resolves.toBe(true);
        });

        it("should reject an incorrect password", async () => {
            const hash = await hashPassword(password);

            await expect(
                verifyPassword("Wrong-Password", hash),
            ).resolves.toBe(false);
        });

        it("should return false for invalid inputs", async () => {
            await expect(
                verifyPassword("", "invalid-hash"),
            ).resolves.toBe(false);

            await expect(
                verifyPassword(password, ""),
            ).resolves.toBe(false);
        });
    });

    describe("passwordNeedsRehash()", () => {
        it("should return false for a hash using current configuration", async () => {
            const hash = await hashPassword(password);

            expect(passwordNeedsRehash(hash)).toBe(false);
        });
    });

    it("should return false for a malformed password hash", async () => {
        await expect(
            verifyPassword(password, "invalid-hash"),
        ).resolves.toBe(false);
    });
});
