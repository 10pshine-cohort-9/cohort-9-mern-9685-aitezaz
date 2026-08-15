const request = require('supertest');
const { expect } = require('chai');
const app = require('../app');
require('./setup');

describe('Exception Handling & Middleware', () => {
  it('should return 404 for unmapped endpoints', async () => {
    const res = await request(app).get('/api/v1/non-existent-endpoint');
    expect(res.status).to.equal(404);
    expect(res.body.success).to.be.false;
    expect(res.body.message).to.include('Route not found');
  });

  it('should return 401 for unauthorized access with malformed JWT', async () => {
    const res = await request(app)
      .get('/api/v1/notes')
      .set('Authorization', 'Bearer invalid.token.string');

    expect(res.status).to.equal(401);
    expect(res.body.success).to.be.false;
    expect(res.body.message).to.include('Invalid authentication token');
  });
});
