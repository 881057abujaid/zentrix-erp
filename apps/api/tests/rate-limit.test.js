import express from "express";
import request from "supertest";
import { describe, it, expect } from "vitest";

import {
    createRateLimiter,
} from "../src/middleware/rate-limit.middleware.js";

const createTestApp = (limit = 2) => {
    const app = express();

    app.use(
        createRateLimiter({
            windowMs: 60 * 1000,
            limit,
        }),
    );

    app.get("/test", (req, res) => {
        res.status(200).json({
            success: true,
            message: "Request successful.",
        });
    });

    return app;
};

describe("API Rate Limiting", () => {
    it("should allow requests within the configured limit", async () => {
        const app = createTestApp(2);

        const firstResponse = await request(app).get("/test");
        const secondResponse = await request(app).get("/test");

        expect(firstResponse.status).toBe(200);
        expect(secondResponse.status).toBe(200);
    });

    it("should reject requests exceeding the configured limit", async () => {
        const app = createTestApp(2);

        await request(app).get("/test");
        await request(app).get("/test");

        const response = await request(app).get("/test");

        expect(response.status).toBe(429);

        expect(response.body).toEqual({
            success: false,
            message: "Too many requests. Please try again later.",
        });
    });

    it("should include standard rate limit headers", async () => {
        const app = createTestApp(2);

        const response = await request(app).get("/test");

        expect(response.headers["ratelimit-policy"]).toBeDefined();
        expect(response.headers["ratelimit-limit"]).toBeDefined();
        expect(response.headers["ratelimit-remaining"]).toBeDefined();
        expect(response.headers["ratelimit-reset"]).toBeDefined();
    });

    it("should not include legacy rate limit headers", async () => {
        const app = createTestApp(2);

        const response = await request(app).get("/test");

        expect(response.headers["x-ratelimit-limit"]).toBeUndefined();
        expect(response.headers["x-ratelimit-remaining"]).toBeUndefined();
    });

    it("should exclude health-check endpoints from rate limiting", async () => {
        const app = express();

        app.use(
            "/api",
            createRateLimiter({
                windowMs: 60 * 1000,
                limit: 1,
            }),
        );

        app.get("/api/v1/health/live", (req, res) => {
            res.status(200).json({
                success: true,
                status: "alive",
            });
        });

        const firstResponse = await request(app)
            .get("/api/v1/health/live");

        const secondResponse = await request(app)
            .get("/api/v1/health/live");

        expect(firstResponse.status).toBe(200);
        expect(secondResponse.status).toBe(200);
    });
});
