import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../server.js';

// Wait for MongoDB connection before running tests (max 15 seconds)
beforeAll(async () => {
    if (mongoose.connection.readyState !== 1) {
        await mongoose.connection.asPromise();
    }
}, 15000);

describe('3D Printer Store Route Tests', () => {
    it('GET / loads the homepage (200 OK)', async () => {
        const res = await request(app).get('/');
        expect(res.status).toBe(200);
        expect(res.text).toContain('<!DOCTYPE html>');
    });

    it('GET /models loads the product catalog from MongoDB (200 OK)', async () => {
        const res = await request(app).get('/models');
        expect(res.status).toBe(200);
        expect(res.text).toContain('<!DOCTYPE html>');
    });

    it('GET /checkout redirects to /login when the user is not authenticated', async () => {
        const res = await request(app).get('/checkout');
        expect(res.status).toBe(302);
        expect(res.headers.location).toBe('/login');
    });

    it('GET /gestionar/comenzi blocks unauthenticated access', async () => {
        const res = await request(app).get('/gestionar/comenzi');
        expect(res.status).toBe(302);
        expect(res.headers.location).toBe('/login');
    });

    it('POST /api/register rejects requests without a Turnstile token (400)', async () => {
        const res = await request(app)
            .post('/api/register')
            .send({ username: 'testuser', email: 'test@test.com', password: '123' });

        expect(res.status).toBe(400);
        expect(res.body.message).toContain('securitate');
    });

    it('POST /api/login returns 404 for a non-existent email', async () => {
        const res = await request(app)
            .post('/api/login')
            .send({ email: 'nonexistent_user_9999@test.com', password: 'abc' });

        expect(res.status).toBe(404);
    });
});

describe('Security & Robustness Tests', () => {
    it('POST /api/login rejects NoSQL injection payloads safely', async () => {
        const res = await request(app)
            .post('/api/login')
            .send({ email: { $ne: null }, password: { $ne: null } });

        expect([400, 401, 404]).toContain(res.status);
    });

    it('POST /checkout blocks unauthenticated order submissions', async () => {
        const res = await request(app)
            .post('/checkout')
            .send({
                phone: '0722123456',
                street: 'Str. Test 1',
                city: 'Bucuresti',
                county: 'Bucuresti',
                zipCode: '300001'
            });

        expect(res.status).toBe(302);
        expect(res.headers.location).toBe('/login');
    });

    it('GET /imprimanta/:id handles invalid MongoDB IDs without crashing or leaking errors', async () => {
        const res = await request(app).get('/imprimanta/invalid-id-123');

        expect([400, 404]).toContain(res.status);
        expect(res.text).not.toContain('CastError');
    });

    it('GET /models does not reflect raw script tags from query parameters (XSS)', async () => {
        const payload = '<script>alert("xss")</script>';
        const res = await request(app).get(`/models?categorie=${encodeURIComponent(payload)}`);

        expect(res.status).not.toBe(500);
        expect(res.text).not.toContain(payload);
    });
});

// Close the MongoDB connection so the test runner exits cleanly
afterAll(async () => {
    await mongoose.connection.close();
});