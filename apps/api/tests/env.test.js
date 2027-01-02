import { describe, it, expect } from "vitest";
import { envSchema } from "../src/config/env.js";

const validEnv = {
    NODE_ENV: "test",
    PORT: "5000",
    CLIENT_URL: "http://localhost:5173",
    MONGODB_URI: "mongodb://127.0.0.1:27017/zentrix_test",
    JWT_ACCESS_TOKEN_SECRET: "a".repeat(64),
};

describe("Environment Configuration", () => {
    it("should accept valid environment variables", () => {
        const result = envSchema.safeParse(validEnv);

        expect(result.success).toBe(true);
    });

    it("should convert PORT into a number", () => {
        const result = envSchema.safeParse(validEnv);

        expect(result.success).toBe(true);
        expect(result.data.PORT).toBe(5000);
    });

    it("should reject an invalid PORT", () => {
        const result = envSchema.safeParse({
            ...validEnv,
            PORT: "70000",
        });

        expect(result.success).toBe(false);
    });

    it("should reject a non-numeric PORT", () => {
        const result = envSchema.safeParse({
            ...validEnv,
            PORT: "invalid",
        });

        expect(result.success).toBe(false);
    });

    it("should reject an invalid NODE_ENV", () => {
        const result = envSchema.safeParse({
            ...validEnv,
            NODE_ENV: "staging",
        });

        expect(result.success).toBe(false);
    });

    it("should reject an invalid MongoDB URI", () => {
        const result = envSchema.safeParse({
            ...validEnv,
            MONGODB_URI: "invalid-uri",
        });

        expect(result.success).toBe(false);
    });

    it("should reject unsupported CLIENT_URL protocols", () => {
        const result = envSchema.safeParse({
            ...validEnv,
            CLIENT_URL: "ftp://localhost:5173",
        });

        expect(result.success).toBe(false);
    });

    it("should require CLIENT_URL in production", () => {
        const result = envSchema.safeParse({
            ...validEnv,
            NODE_ENV: "production",
            CLIENT_URL: undefined,
        });

        expect(result.success).toBe(false);
    });

    it("should provide default CLIENT_URL when omitted in development", () => {
        const { CLIENT_URL, ...developmentEnv } = validEnv;

        const result = envSchema.safeParse({
            ...developmentEnv,
            NODE_ENV: "development",
        });

        expect(result.success).toBe(true);
        expect(result.data.CLIENT_URL).toBe(
            "http://localhost:5173",
        );
    });

    it("should reject a JWT secret shorter than 256 bits", () => {
        const result = envSchema.safeParse({
            ...validEnv,
            JWT_ACCESS_TOKEN_SECRET: "a".repeat(63),
        });

        expect(result.success).toBe(false);
    });

    it("should reject a non-hexadecimal JWT secret", () => {
        const result = envSchema.safeParse({
            ...validEnv,
            JWT_ACCESS_TOKEN_SECRET: "z".repeat(64),
        });

        expect(result.success).toBe(false);
    });

    it("should provide default JWT configuration", () => {
        const result = envSchema.safeParse(validEnv);

        expect(result.success).toBe(true);
        expect(result.data.JWT_ACCESS_TOKEN_ISSUER).toBe("zentrix-erp");
        expect(result.data.JWT_ACCESS_TOKEN_AUDIENCE).toBe("zentrix-erp-api");
        expect(result.data.JWT_ACCESS_TOKEN_EXPIRES_IN).toBe("10m");
    });
});
