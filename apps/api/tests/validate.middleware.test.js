import express from 'express';
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { z } from 'zod';

import validate from '../src/middleware/validate.middleware.js';
import { errorHandler } from '../src/middleware/error.middleware.js';

describe('Validation Middleware', () => {
    const testApp = express();

    testApp.use(express.json());

    const userSchema = z.object({
        body: z.object({
            name: z.string().min(2),
            email: z.email(),
        }),
    });

    testApp.post(
        '/users',
        validate(userSchema),
        (req, res) => {
            res.status(201).json({
                success: true,
                data: req.validatedData,
            });
        },
    );

    testApp.use(errorHandler);

    it('should accept valid request data', async () => {
        const response = await request(testApp)
            .post('/users')
            .send({
                name: 'Abujaid',
                email: 'abujaid@example.com',
            });

        expect(response.status).toBe(201);

        expect(response.body.data.body.name).toBe('Abujaid');
    });

    it('should reject invalid request data', async () => {
        const response = await request(testApp)
            .post('/users')
            .send({
                name: 'A',
                email: 'invalid-email',
            });

        expect(response.status).toBe(400);

        expect(response.body).toMatchObject({
            success: false,
            message: 'Request validation failed.',
            errors: [
                {
                    field: 'body.name',
                },
                {
                    field: 'body.email',
                },
            ],
        });
    });
});
