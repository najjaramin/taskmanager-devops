const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../db', () => ({
    query: jest.fn()
}));

const pool = require('../db');
jest.mock('../notification-client', () => ({ notifyTaskCreated: jest.fn().mockResolvedValue(undefined), deleteTaskNotifications: jest.fn().mockResolvedValue(undefined) }));
const app = require('../app');

process.env.JWT_SECRET = 'secret-de-test-uniquement';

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

test('Acces sans token refuse', async () => {
    const res = await request(app).get('/tasks');
    expect(res.statusCode).toBe(401);
});

test('Creation dune tache', async () => {
    pool.query.mockResolvedValue({
        rows: [{ id: '1', title: 'Docker', status: 'TODO' }]
    });

    const res = await request(app)
        .post('/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Docker' });

    expect(res.statusCode).toBe(201);
});

test('Consultation des taches', async () => {
    pool.query.mockResolvedValue({
        rows: [{ id: '1', title: 'Docker' }]
    });

    const res = await request(app)
        .get('/tasks')
        .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE user_id = $1'),
        ['1']
    );
});

test('Modification dune tache', async () => {
    pool.query.mockResolvedValue({
        rowCount: 1,
        rows: [{ id: '1', status: 'DONE' }]
    });

    const res = await request(app)
        .put('/tasks/1')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Docker', status: 'DONE' });

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('DONE');
});

test('Suppression dune tache', async () => {
    pool.query.mockResolvedValue({ rowCount: 1 });

    const res = await request(app)
        .delete('/tasks/1')
        .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(204);
});
