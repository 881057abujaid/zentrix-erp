import { describe, it, expect } from 'vitest';
import request from 'supertest';

import app from '../src/app.js';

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
});
