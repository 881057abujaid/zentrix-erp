import { describe, it, expect } from "vitest";
import request from "supertest";

import app from "../src/app.js";

describe("Helmet Security Headers", () => {
    it("should include X-Content-Type-Options", async () => {
        const response = await request(app)
            .get("/api/v1/health/live");

        expect(response.headers["x-content-type-options"])
            .toBe("nosniff");
    });

    it("should include X-Frame-Options", async () => {
        const response = await request(app)
            .get("/api/v1/health/live");

        expect(response.headers["x-frame-options"])
            .toBe("SAMEORIGIN");
    });

    it("should include Referrer-Policy", async () => {
        const response = await request(app)
            .get("/api/v1/health/live");

        expect(response.headers["referrer-policy"])
            .toBe("no-referrer");
    });

    it("should include Content-Security-Policy", async () => {
        const response = await request(app)
            .get("/api/v1/health/live");

        expect(response.headers["content-security-policy"])
            .toBeDefined();
    });

    it("should include Cross-Origin-Opener-Policy", async () => {
        const response = await request(app)
            .get("/api/v1/health/live");

        expect(response.headers["cross-origin-opener-policy"])
            .toBeDefined();
    });

    it("should not expose X-Powered-By header", async () => {
        const response = await request(app)
            .get("/api/v1/health/live");

        expect(response.headers["x-powered-by"])
            .toBeUndefined();
    });
});
