const request = require('supertest');
const { expect } = require('chai');
const app = require('../app');
require('./setup');

describe('Export & Import APIs', () => {
  let token;

  beforeEach(async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
      name: 'Export User',
      email: 'exporter@example.com',
      password: 'password123',
    });
    token = reg.body.data.token;

    await request(app)
      .post('/api/v1/notes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Note for Export',
        content: 'Testing JSON and Markdown export functionality.',
        tags: ['backup', 'export'],
      });
  });

  describe('GET /api/v1/data/export', () => {
    it('should export notes in JSON format', async () => {
      const res = await request(app)
        .get('/api/v1/data/export?format=json')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).to.equal(200);
      expect(res.header['content-type']).to.include('application/json');
      const json = JSON.parse(res.text);
      expect(json).to.have.property('totalNotes');
      expect(json.notes.length).to.be.at.least(1);
    });

    it('should export notes in Markdown format', async () => {
      const res = await request(app)
        .get('/api/v1/data/export?format=markdown')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).to.equal(200);
      expect(res.text).to.include('# Notes Export');
      expect(res.text).to.include('Note for Export');
    });
  });

  describe('POST /api/v1/data/import', () => {
    it('should import array of notes', async () => {
      const importPayload = {
        notes: [
          { title: 'Imported Note A', content: 'Content A', tags: ['imported'] },
          { title: 'Imported Note B', content: 'Content B', tags: ['imported'] },
        ],
      };

      const res = await request(app)
        .post('/api/v1/data/import')
        .set('Authorization', `Bearer ${token}`)
        .send(importPayload);

      expect(res.status).to.equal(201);
      expect(res.body.success).to.be.true;
      expect(res.body.data.count).to.equal(2);
    });
  });
});
