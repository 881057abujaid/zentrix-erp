import { describe, it, expect } from "vitest";
import request from "supertest";

import app from "../src/app.js";

const allowedOrigin = "http://localhost:5173";
const unauthorizedOrigin = "https://malicious-example.com";

describe("CORS Security", () => {
    it("should allow requests from the configured frontend origin", async () => {
        const response = await request(app)
            .get("/api/v1/health/live")
            .set("Origin", allowedOrigin);

        expect(response.headers["access-control-allow-origin"])
            .toBe(allowedOrigin);

        expect(response.headers["access-control-allow-credentials"])
            .toBe("true");
    });

    it("should not allow unauthorized origins", async () => {
        const response = await request(app)
            .get("/api/v1/health/live")
            .set("Origin", unauthorizedOrigin);

        expect(response.headers["access-control-allow-origin"])
            .toBeUndefined();
    });

    it("should handle preflight OPTIONS requests", async () => {
        const response = await request(app)
            .options("/api/v1/health/live")
            .set("Origin", allowedOrigin)
            .set("Access-Control-Request-Method", "POST")
            .set("Access-Control-Request-Headers", "Content-Type, Authorization");

        expect(response.status).toBe(204);

        expect(response.headers["access-control-allow-origin"])
            .toBe(allowedOrigin);

        expect(response.headers["access-control-allow-credentials"])
            .toBe("true");
    });

    it("should allow only configured HTTP methods", async () => {
        const response = await request(app)
            .options("/api/v1/health/live")
            .set("Origin", allowedOrigin)
            .set("Access-Control-Request-Method", "DELETE");

        expect(response.status).toBe(204);

        expect(response.headers["access-control-allow-methods"])
            .toContain("DELETE");
    });

    it("should allow configured request headers", async () => {
        const response = await request(app)
            .options("/api/v1/health/live")
            .set("Origin", allowedOrigin)
            .set("Access-Control-Request-Method", "POST")
            .set("Access-Control-Request-Headers", "Content-Type, Authorization");

        expect(response.headers["access-control-allow-headers"])
            .toContain("Content-Type");

        expect(response.headers["access-control-allow-headers"])
            .toContain("Authorization");
    });
});
