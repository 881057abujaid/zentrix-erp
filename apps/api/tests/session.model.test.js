import mongoose from "mongoose";
import { describe, it, expect } from "vitest";

import { Session } from "../src/modules/auth/models/session.model.js";

describe("Session Model", () => {
    it("should create a valid session document", () => {
        const session = new Session({
            userId: new mongoose.Types.ObjectId(),
            tokenHash: "a".repeat(64),
            familyId: new mongoose.Types.ObjectId(),
            expiresAt: new Date(Date.now() + 86400000),
        });

        expect(session.userId).toBeDefined();
        expect(session.tokenHash).toBe("a".repeat(64));
        expect(session.familyId).toBeDefined();
        expect(session.expiresAt).toBeInstanceOf(Date);
    });

    it("should require userId", async () => {
        const session = new Session({
            tokenHash: "a".repeat(64),
            familyId: new mongoose.Types.ObjectId(),
            expiresAt: new Date(Date.now() + 86400000),
        });

        await expect(session.validate()).rejects.toMatchObject({
            errors: {
                userId: expect.anything(),
            },
        });
    });

    it("should require tokenHash", async () => {
        const session = new Session({
            userId: new mongoose.Types.ObjectId(),
            familyId: new mongoose.Types.ObjectId(),
            expiresAt: new Date(Date.now() + 86400000),
        });

        await expect(session.validate()).rejects.toHaveProperty(
            "errors.tokenHash",
        );
    });

    it("should require familyId", async () => {
        const session = new Session({
            userId: new mongoose.Types.ObjectId(),
            tokenHash: "a".repeat(64),
            expiresAt: new Date(Date.now() + 86400000),
        });

        await expect(session.validate()).rejects.toHaveProperty(
            "errors.familyId",
        );
    });

    it("should require expiresAt", async () => {
        const session = new Session({
            userId: new mongoose.Types.ObjectId(),
            tokenHash: "a".repeat(64),
            familyId: new mongoose.Types.ObjectId(),
        });

        await expect(session.validate()).rejects.toHaveProperty(
            "errors.expiresAt",
        );
    });

    it("should default revokedAt to null", () => {
        const session = new Session({
            userId: new mongoose.Types.ObjectId(),
            tokenHash: "a".repeat(64),
            familyId: new mongoose.Types.ObjectId(),
            expiresAt: new Date(Date.now() + 86400000),
        });

        expect(session.revokedAt).toBeNull();
    });

    it("should default replacedBy to null", () => {
        const session = new Session({
            userId: new mongoose.Types.ObjectId(),
            tokenHash: "a".repeat(64),
            familyId: new mongoose.Types.ObjectId(),
            expiresAt: new Date(Date.now() + 86400000),
        });

        expect(session.replacedBy).toBeNull();
    });

    it("should default lastUsedAt to null", () => {
        const session = new Session({
            userId: new mongoose.Types.ObjectId(),
            tokenHash: "a".repeat(64),
            familyId: new mongoose.Types.ObjectId(),
            expiresAt: new Date(Date.now() + 86400000),
        });

        expect(session.lastUsedAt).toBeNull();
    });

    it("should enable timestamps", () => {
        expect(Session.schema.options.timestamps).toBe(true);

        expect(
            Session.schema.path("createdAt"),
        ).toBeDefined();

        expect(
            Session.schema.path("updatedAt"),
        ).toBeDefined();
    });

    it("should hide tokenHash from default queries", () => {
        const pathOptions = Session.schema.path("tokenHash").options;

        expect(pathOptions.select).toBe(false);
    });

    it("should disable version key", () => {
        expect(Session.schema.options.versionKey).toBe(false);
    });

    it("should enable strict mode", () => {
        expect(Session.schema.options.strict).toBe("throw");
    });

    it("should configure a TTL index on expiresAt", () => {
        const indexes = Session.schema.indexes();

        const ttlIndex = indexes.find(
            ([fields, options]) =>
                fields.expiresAt === 1 &&
                options.expireAfterSeconds === 0,
        );

        expect(ttlIndex).toBeDefined();
    });

    it("should configure a familyId index", () => {
        const indexes = Session.schema.indexes();

        expect(
            indexes.some(([fields]) => fields.familyId === 1),
        ).toBe(true);
    });
});
