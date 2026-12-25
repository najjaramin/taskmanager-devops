const request = require('supertest');
const app = require('../app');

test('Auth Service health check', async () => {
    const response = await request(app).get('/health');

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe('UP');
});
