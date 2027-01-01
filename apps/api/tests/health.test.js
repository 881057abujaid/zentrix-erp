import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from "vitest";

import request from "supertest";

const mocks = vi.hoisted(() => ({
    connection: {
        readyState: 1,
    },
}));

vi.mock("mongoose", () => ({
    default: {
        connection: mocks.connection,
    },
}));

import app from "../src/app.js";

describe("Health API", () => {
    beforeEach(() => {
        mocks.connection.readyState = 1;
    });

    describe("Liveness Check", () => {
        it("should return HTTP 200 when application is alive", async () => {
            const response = await request(app)
                .get("/api/v1/health/live");

            expect(response.status).toBe(200);

            expect(response.body).toMatchObject({
                success: true,
                message: "ZENTRIX ERP API is running.",
                data: {
                    status: "alive",
                    environment: "test",
                },
            });

            expect(
                new Date(response.body.data.timestamp).toISOString(),
            ).toBe(response.body.data.timestamp);
        });

        it("should return HTTP 200 even when database is disconnected", async () => {
            mocks.connection.readyState = 0;

            const response = await request(app)
                .get("/api/v1/health/live");

            expect(response.status).toBe(200);
            expect(response.body.data.status).toBe("alive");
        });
    });

    describe("Readiness Check", () => {
        it("should return HTTP 200 when database is connected", async () => {
            mocks.connection.readyState = 1;

            const response = await request(app)
                .get("/api/v1/health/ready");

            expect(response.status).toBe(200);

            expect(response.body).toMatchObject({
                success: true,
                message: "ZENTRIX ERP API is ready.",
                data: {
                    status: "ready",
                    database: "connected",
                },
            });
        });

        it("should return HTTP 503 when database is disconnected", async () => {
            mocks.connection.readyState = 0;

            const response = await request(app)
                .get("/api/v1/health/ready");

            expect(response.status).toBe(503);

            expect(response.body).toMatchObject({
                success: false,
                message: "ZENTRIX ERP API is not ready.",
                data: {
                    status: "unready",
                    database: "disconnected",
                },
            });
        });

        it("should return HTTP 503 when database is connecting", async () => {
            mocks.connection.readyState = 2;

            const response = await request(app)
                .get("/api/v1/health/ready");

            expect(response.status).toBe(503);
            expect(response.body.data.status).toBe("unready");
        });

        it("should return HTTP 503 when database is disconnecting", async () => {
            mocks.connection.readyState = 3;

            const response = await request(app)
                .get("/api/v1/health/ready");

            expect(response.status).toBe(503);
            expect(response.body.data.status).toBe("unready");
        });
    });

    describe("Backward Compatibility", () => {
        it("should preserve the existing health endpoint", async () => {
            const response = await request(app)
                .get("/api/v1/health");

            expect(response.status).toBe(200);

            expect(response.body).toMatchObject({
                success: true,
                message: "ZENTRIX ERP API is ready.",
                data: {
                    status: "ready",
                    database: "connected",
                },
            });
        });
    });
});
