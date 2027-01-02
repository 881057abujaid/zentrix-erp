import express from 'express';
import { describe, it, expect } from 'vitest';
import request from 'supertest';

import app from '../src/app.js';
import ApiError from '../src/utils/api-error.js';
import { errorHandler } from '../src/middleware/error.middleware.js';

const createParserTestApp = (limit = "1mb") => {
    const testApp = express();

    testApp.use(express.json({ limit }));

    testApp.post("/test", (req, res) => {
        res.status(200).json({
            success: true,
            data: req.body,
        });
    });

    testApp.use(errorHandler);

    return testApp;
};

describe('Error Handling', () => {
    it('should return 404 for an unknown route', async () => {
        const response = await request(app)
            .get('/api/v1/unknown-route');

        expect(response.status).toBe(404);

        expect(response.body).toMatchObject({
            success: false,
            message: 'Route not found: GET /api/v1/unknown-route',
        });
    });

    it('should return a custom operational error', async () => {
        const testApp = express();

        testApp.get('/test-error', (req, res, next) => {
            next(new ApiError('Resource not found.', 404));
        });

        testApp.use(errorHandler);

        const response = await request(testApp)
            .get('/test-error');

        expect(response.status).toBe(404);

        expect(response.body).toEqual({
            success: false,
            message: 'Resource not found.',
        });
    });

    it('should hide unexpected error details', async () => {
        const testApp = express();

        testApp.get('/test-error', () => {
            throw new Error('Sensitive internal information');
        });

        testApp.use(errorHandler);

        const response = await request(testApp)
            .get('/test-error');

        expect(response.status).toBe(500);

        expect(response.body).toEqual({
            success: false,
            message: 'Internal server error',
        });
    });

    it("should return 400 for invalid JSON payload", async () => {
        const testApp = createParserTestApp();

        const response = await request(testApp)
            .post("/test")
            .set("Content-Type", "application/json")
            .send('{"name":}');

        expect(response.status).toBe(400);

        expect(response.body).toEqual({
            success: false,
            message: "Invalid JSON payload.",
        });
    });

    it("should return 413 for oversized payload", async () => {
        const testApp = createParserTestApp("10b");

        const response = await request(testApp)
            .post("/test")
            .set("Content-Type", "application/json")
            .send(JSON.stringify({
                name: "Abujaid",
            }));

        expect(response.status).toBe(413);

        expect(response.body).toEqual({
            success: false,
            message: "Request payload is too large.",
        });
    });

    it("should return 415 for unsupported content encoding", async () => {
        const testApp = createParserTestApp();

        const response = await request(testApp)
            .post("/test")
            .set("Content-Type", "application/json")
            .set("Content-Encoding", "unsupported")
            .send('{"name":"Abujaid"}');

        expect(response.status).toBe(415);

        expect(response.body).toEqual({
            success: false,
            message: "Unsupported content encoding.",
        });
    });
});