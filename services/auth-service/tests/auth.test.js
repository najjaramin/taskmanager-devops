const request = require('supertest');
const bcrypt = require('bcryptjs');

jest.mock('../db', () => ({
    query: jest.fn()
}));

const pool = require('../db');
const app = require('../app');

process.env.JWT_SECRET = 'secret-utilise-uniquement-pour-les-tests';

beforeEach(() => {
    jest.clearAllMocks();
});

test('Inscription valide', async () => {
    pool.query.mockResolvedValue({
        rows: [{
            id: '1',
            name: 'Amin',
            email: 'amin@example.com'
        }]
    });

    const response = await request(app)
        .post('/auth/register')
        .send({
            name: 'Amin',
            email: 'amin@example.com',
            password: 'TestPass2026!'
        });

    expect(response.statusCode).toBe(201);
});

test('Inscription invalide', async () => {
    const response = await request(app)
        .post('/auth/register')
        .send({ name: 'Amin' });

    expect(response.statusCode).toBe(400);
});

test('Connexion valide', async () => {
    pool.query.mockResolvedValue({
        rows: [{
            id: '1',
            name: 'Amin',
            email: 'amin@example.com',
            password_hash: await bcrypt.hash('TestPass2026!', 4)
        }]
    });

    const response = await request(app)
        .post('/auth/login')
        .send({
            email: 'amin@example.com',
            password: 'TestPass2026!'
        });

    expect(response.statusCode).toBe(200);
    expect(response.body.token).toBeDefined();
});

test('Connexion refusée', async () => {
    pool.query.mockResolvedValue({ rows: [] });

    const response = await request(app)
        .post('/auth/login')
        .send({
            email: 'inconnu@example.com',
            password: 'WrongPassword'
        });

    expect(response.statusCode).toBe(401);
});
