import { describe, it, expect } from "vitest";
import { createHash } from "node:crypto";

import {
    generateRefreshToken,
    hashRefreshToken,
    verifyRefreshToken,
} from "../src/modules/auth/services/refresh-token.service.js";

describe("Refresh Token Service", () => {
    describe("generateRefreshToken()", () => {
        it("should generate a string token", () => {
            const token = generateRefreshToken();

            expect(typeof token).toBe("string");
        });

        it("should generate a base64url token", () => {
            const token = generateRefreshToken();

            expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
        });

        it("should generate tokens with 43 characters", () => {
            const token = generateRefreshToken();

            expect(token).toHaveLength(43);
        });

        it("should generate unique tokens", () => {
            const firstToken = generateRefreshToken();
            const secondToken = generateRefreshToken();

            expect(firstToken).not.toBe(secondToken);
        });
    });

    describe("hashRefreshToken()", () => {
        it("should generate a SHA-256 hash", () => {
            const token = generateRefreshToken();

            const hash = hashRefreshToken(token);

            expect(hash).toMatch(/^[a-f0-9]{64}$/);
        });

        it("should generate the expected SHA-256 hash", () => {
            const token = "test-refresh-token";

            const expectedHash = createHash("sha256")
                .update(token, "utf8")
                .digest("hex");

            expect(hashRefreshToken(token)).toBe(expectedHash);
        });

        it("should generate consistent hashes for the same token", () => {
            const token = generateRefreshToken();

            expect(hashRefreshToken(token)).toBe(
                hashRefreshToken(token),
            );
        });

        it("should reject an empty token", () => {
            expect(() => hashRefreshToken("")).toThrow(TypeError);
        });

        it("should reject a non-string token", () => {
            expect(() => hashRefreshToken(null)).toThrow(TypeError);
        });
    });

    describe("verifyRefreshToken()", () => {
        it("should verify a valid token", () => {
            const token = generateRefreshToken();
            const hash = hashRefreshToken(token);

            expect(verifyRefreshToken(token, hash)).toBe(true);
        });

        it("should reject an incorrect token", () => {
            const token = generateRefreshToken();
            const hash = hashRefreshToken(token);

            expect(
                verifyRefreshToken("wrong-token", hash),
            ).toBe(false);
        });

        it("should reject an invalid stored hash", () => {
            const token = generateRefreshToken();

            expect(
                verifyRefreshToken(token, "invalid-hash"),
            ).toBe(false);
        });

        it("should reject an empty token", () => {
            const hash = hashRefreshToken("test-token");

            expect(verifyRefreshToken("", hash)).toBe(false);
        });

        it("should reject an empty stored hash", () => {
            expect(
                verifyRefreshToken("test-token", ""),
            ).toBe(false);
        });

        it("should reject non-string inputs", () => {
            expect(
                verifyRefreshToken(null, null),
            ).toBe(false);
        });
    });
});
