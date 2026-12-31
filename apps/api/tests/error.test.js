import express from 'express';
import { describe, it, expect } from 'vitest';
import request from 'supertest';

import app from '../src/app.js';
import ApiError from '../src/utils/api-error.js';
import { errorHandler } from '../src/middleware/error.middleware.js';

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
});