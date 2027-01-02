import { describe, it, expect } from "vitest";
import { SignJWT } from "jose";

import {
    signAccessToken,
    verifyAccessToken,
} from "../src/modules/auth/services/token.service.js";

import { env } from "../src/config/env.js";

const secret = Buffer.from(
    env.JWT_ACCESS_TOKEN_SECRET,
    "hex",
);

const createCustomToken = async ({
    issuer = env.JWT_ACCESS_TOKEN_ISSUER,
    audience = env.JWT_ACCESS_TOKEN_AUDIENCE,
    algorithm = "HS256",
    tokenType = "access",
    subject = "user-123",
    expiration = "10m",
} = {}) => {
    return new SignJWT({ tokenType })
        .setProtectedHeader({
            alg: algorithm,
            typ: "JWT",
        })
        .setSubject(subject)
        .setIssuer(issuer)
        .setAudience(audience)
        .setIssuedAt()
        .setExpirationTime(expiration)
        .sign(secret);
};

describe("JWT Token Service", () => {
    it("should generate a valid access token", async () => {
        const token = await signAccessToken({
            userId: "user-123",
        });

        expect(typeof token).toBe("string");
        expect(token.split(".")).toHaveLength(3);
    });

    it("should verify a valid access token", async () => {
        const token = await signAccessToken({
            userId: "user-123",
        });

        const payload = await verifyAccessToken(token);

        expect(payload.sub).toBe("user-123");
        expect(payload.tokenType).toBe("access");
        expect(payload.iss).toBe(
            env.JWT_ACCESS_TOKEN_ISSUER,
        );
        expect(payload.aud).toBe(
            env.JWT_ACCESS_TOKEN_AUDIENCE,
        );
    });

    it("should reject an empty user ID", async () => {
        await expect(
            signAccessToken({ userId: "" }),
        ).rejects.toThrow(TypeError);
    });

    it("should reject a missing user ID", async () => {
        await expect(
            signAccessToken({}),
        ).rejects.toThrow(TypeError);
    });

    it("should reject an empty token", async () => {
        await expect(
            verifyAccessToken(""),
        ).rejects.toThrow(TypeError);
    });

    it("should reject a malformed token", async () => {
        await expect(
            verifyAccessToken("invalid.token.value"),
        ).rejects.toThrow();
    });

    it("should reject a token with an invalid signature", async () => {
        const token = await signAccessToken({
            userId: "user-123",
        });

        const tamperedToken = `${token.slice(0, -1)}x`;

        await expect(
            verifyAccessToken(tamperedToken),
        ).rejects.toThrow();
    });

    it("should reject a token with the wrong issuer", async () => {
        const token = await createCustomToken({
            issuer: "wrong-issuer",
        });

        await expect(
            verifyAccessToken(token),
        ).rejects.toThrow();
    });

    it("should reject a token with the wrong audience", async () => {
        const token = await createCustomToken({
            audience: "wrong-audience",
        });

        await expect(
            verifyAccessToken(token),
        ).rejects.toThrow();
    });

    it("should reject an unsupported algorithm", async () => {
        const token = await createCustomToken({
            algorithm: "HS384",
        });

        await expect(
            verifyAccessToken(token),
        ).rejects.toThrow();
    });

    it("should reject an expired token", async () => {
        const token = await createCustomToken({
            expiration: "0s",
        });

        await expect(
            verifyAccessToken(token),
        ).rejects.toThrow();
    });

    it("should reject a token with an invalid purpose", async () => {
        const token = await createCustomToken({
            tokenType: "refresh",
        });

        await expect(
            verifyAccessToken(token),
        ).rejects.toThrow("Invalid access token.");
    });
});
