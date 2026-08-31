const request = require('supertest');
const { expect } = require('chai');
const app = require('../app');
require('./setup');

describe('Authentication & User Management APIs', () => {
  const testUser = {
    name: 'Jane Doe',
    email: 'jane@example.com',
    password: 'Password123!',
    avatarColor: '#C85A32',
  };

  describe('POST /api/v1/auth/register', () => {
    it('should register a new user successfully and return token', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(testUser);

      expect(res.status).to.equal(201);
      expect(res.body.success).to.be.true;
      expect(res.body.data).to.have.property('token');
      expect(res.body.data.user).to.have.property('email', testUser.email);
      expect(res.body.data.user).to.not.have.property('password');
    });

    it('should reject registration if email is already in use', async () => {
      await request(app).post('/api/v1/auth/register').send(testUser);

      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(testUser);

      expect(res.status).to.equal(409);
      expect(res.body.success).to.be.false;
      expect(res.body.message).to.include('already exists');
    });

    it('should fail when password length is less than 6 characters', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({ ...testUser, password: '123' });

      expect(res.status).to.equal(422);
      expect(res.body.success).to.be.false;
    });
  });

  describe('POST /api/v1/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/v1/auth/register').send(testUser);
    });

    it('should log in with valid credentials and return JWT', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password,
        });

      expect(res.status).to.equal(200);
      expect(res.body.success).to.be.true;
      expect(res.body.data).to.have.property('token');
      expect(res.body.data.user.email).to.equal(testUser.email);
    });

    it('should reject login with wrong password', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: testUser.email,
          password: 'wrongpassword',
        });

      expect(res.status).to.equal(401);
      expect(res.body.success).to.be.false;
    });
  });

  describe('GET /api/v1/auth/profile', () => {
    let token;

    beforeEach(async () => {
      const reg = await request(app).post('/api/v1/auth/register').send(testUser);
      token = reg.body.data.token;
    });

    it('should return profile and stats with valid Bearer token', async () => {
      const res = await request(app)
        .get('/api/v1/auth/profile')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).to.equal(200);
      expect(res.body.success).to.be.true;
      expect(res.body.data.user.email).to.equal(testUser.email);
      expect(res.body.data.stats).to.have.property('activeNotes');
    });

    it('should reject request when token is missing', async () => {
      const res = await request(app).get('/api/v1/auth/profile');
      expect(res.status).to.equal(401);
      expect(res.body.success).to.be.false;
    });
  });
});
