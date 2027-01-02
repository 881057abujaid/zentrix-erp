import express from "express";
import request from "supertest";
import { describe, it, expect } from "vitest";

import {
    requestParsingMiddleware,
} from "../src/middleware/request-parsing.middleware.js";

import {
    errorHandler,
} from "../src/middleware/error.middleware.js";

const app = express();

// Use the actual production middleware
app.use(...requestParsingMiddleware);

// Test endpoint
app.post("/test", (req, res) => {
    res.status(200).json({
        body: req.body,
        cookies: req.cookies,
    });
});

// Error handling
app.use(errorHandler);

describe("Request Parsing Middleware", () => {
    it("should parse JSON request bodies", async () => {
        const response = await request(app)
            .post("/test")
            .send({
                name: "ZENTRIX",
                version: 1,
            });

        expect(response.status).toBe(200);

        expect(response.body.body).toEqual({
            name: "ZENTRIX",
            version: 1,
        });
    });

    it("should reject primitive JSON payloads", async () => {
        const response = await request(app)
            .post("/test")
            .set("Content-Type", "application/json")
            .send('"invalid"');

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    it("should reject oversized JSON payloads", async () => {
        const response = await request(app)
            .post("/test")
            .send({
                data: "A".repeat(1024 * 1024 + 100),
            });

        expect(response.status).toBe(413);
        expect(response.body.message).toBe(
            "Request payload is too large.",
        );
    });

    it("should parse URL-encoded form data", async () => {
        const response = await request(app)
            .post("/test")
            .type("form")
            .send({
                username: "admin",
                company: "ZENTRIX ERP",
            });

        expect(response.status).toBe(200);

        expect(response.body.body).toEqual({
            username: "admin",
            company: "ZENTRIX ERP",
        });
    });

    it("should reject more than 100 form parameters", async () => {
        const params = new URLSearchParams();

        for (let i = 0; i < 101; i++) {
            params.append(`field${i}`, `value${i}`);
        }

        const response = await request(app)
            .post("/test")
            .set(
                "Content-Type",
                "application/x-www-form-urlencoded",
            )
            .send(params.toString());

        expect(response.status).toBe(413);

        expect(response.body.message).toBe(
            "Too many form parameters.",
        );
    });

    it("should parse cookies from request headers", async () => {
        const response = await request(app)
            .post("/test")
            .set("Cookie", "session=test-session; theme=dark")
            .send({
                action: "test",
            });

        expect(response.status).toBe(200);

        expect(response.body.cookies).toEqual({
            session: "test-session",
            theme: "dark",
        });
    });
});
