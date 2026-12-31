import { describe, it, expect } from 'vitest';
import request from 'supertest';

import app from '../src/app.js';

describe('Health API', () => {
    it('should return HTTP 200 with healthy status', async () => {
        const response = await request(app)
            .get('/api/v1/health');

        expect(response.status).toBe(200);

        expect(response.body).toMatchObject({
            success: true,
            message: 'Zentrix ERP API is running.',
            data: {
                status: 'healthy',
                environment: 'test',
            },
        });

        expect(response.body.data.timestamp).toBeDefined();
    });
});