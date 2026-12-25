const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../db', () => ({
    query: jest.fn()
}));

const pool = require('../db');
const app = require('../app');

process.env.JWT_SECRET = 'secret-jwt-de-test';
process.env.INTERNAL_API_KEY = 'cle-interne-de-test';

const token = jwt.sign(
    { sub: '1' },
    process.env.JWT_SECRET
);

beforeEach(() => {
    pool.query.mockReset();
});

test('Health Check', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
});

test('Creation sans cle interne refusee', async () => {
    const res = await request(app)
        .post('/internal/notifications')
        .send({ user_id: '1', message: 'Test' });

    expect(res.statusCode).toBe(401);
});

test('Creation de notification', async () => {
    pool.query.mockResolvedValue({
        rows: [{ id: '1', message: 'Test', is_read: false }]
    });

    const res = await request(app)
        .post('/internal/notifications')
        .set('x-internal-key', process.env.INTERNAL_API_KEY)
        .send({ user_id: '1', message: 'Test' });

    expect(res.statusCode).toBe(201);
});

test('Consultation sans JWT refusee', async () => {
    const res = await request(app).get('/notifications');
    expect(res.statusCode).toBe(401);
});

test('Consultation des notifications', async () => {
    pool.query.mockResolvedValue({
        rows: [{ id: '1', message: 'Test' }]
    });

    const res = await request(app)
        .get('/notifications')
        .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(1);
});

test('Marquer une notification comme lue', async () => {
    pool.query.mockResolvedValue({
        rowCount: 1,
        rows: [{ id: '1', is_read: true }]
    });

    const res = await request(app)
        .patch('/notifications/1/read')
        .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.is_read).toBe(true);
});
