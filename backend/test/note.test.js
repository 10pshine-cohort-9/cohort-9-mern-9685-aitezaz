const request = require('supertest');
const { expect } = require('chai');
const app = require('../app');
require('./setup');

describe('Note Management APIs', () => {
  let user1Token;
  let user2Token;

  beforeEach(async () => {
    const res1 = await request(app).post('/api/v1/auth/register').send({
      name: 'User One',
      email: 'user1@example.com',
      password: 'password123',
    });
    user1Token = res1.body.data.token;

    const res2 = await request(app).post('/api/v1/auth/register').send({
      name: 'User Two',
      email: 'user2@example.com',
      password: 'password123',
    });
    user2Token = res2.body.data.token;
  });

  describe('POST /api/v1/notes', () => {
    it('should create a new note with tags and color', async () => {
      const newNote = {
        title: 'Design System Architecture',
        content: 'Building a warm terracotta themed UI.',
        richContent: '<h2>Design System</h2><p>Building a warm terracotta themed UI.</p>',
        tags: ['design', 'ui', 'architecture'],
        category: 'Work',
        color: 'terracotta',
        isPinned: true,
      };

      const res = await request(app)
        .post('/api/v1/notes')
        .set('Authorization', `Bearer ${user1Token}`)
        .send(newNote);

      expect(res.status).to.equal(201);
      expect(res.body.success).to.be.true;
      expect(res.body.data.title).to.equal(newNote.title);
      expect(res.body.data.tags).to.include('design');
      expect(res.body.data.wordCount).to.be.above(0);
    });
  });

  describe('GET /api/v1/notes and search', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/v1/notes')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ title: 'React Hooks Deep Dive', content: 'Understanding useMemo and useCallback', tags: ['react', 'javascript'] });

      await request(app)
        .post('/api/v1/notes')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ title: 'MongoDB Indexing Strategy', content: 'Compound index on user and status', tags: ['database', 'mongo'] });
    });

    it('should retrieve notes for authenticated user', async () => {
      const res = await request(app)
        .get('/api/v1/notes')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).to.equal(200);
      expect(res.body.data.length).to.be.at.least(2);
    });

    it('should filter notes by search query', async () => {
      const res = await request(app)
        .get('/api/v1/notes?search=Hooks')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).to.equal(200);
      expect(res.body.data.length).to.equal(1);
      expect(res.body.data[0].title).to.equal('React Hooks Deep Dive');
    });

    it('should prevent User 2 from seeing User 1 notes', async () => {
      const res = await request(app)
        .get('/api/v1/notes?search=Hooks')
        .set('Authorization', `Bearer ${user2Token}`);

      expect(res.status).to.equal(200);
      expect(res.body.data.length).to.equal(0);
    });
  });

  describe('PUT /api/v1/notes/:id and Lifecycle transitions', () => {
    let createdNoteId;

    beforeEach(async () => {
      const res = await request(app)
        .post('/api/v1/notes')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ title: 'Initial Note Title', content: 'Initial note content.' });

      createdNoteId = res.body.data._id;
    });

    it('should update note title and content', async () => {
      const res = await request(app)
        .put(`/api/v1/notes/${createdNoteId}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ title: 'Updated Note Title', content: 'Updated content here.' });

      expect(res.status).to.equal(200);
      expect(res.body.data.title).to.equal('Updated Note Title');
    });

    it('should toggle pin status', async () => {
      const res = await request(app)
        .patch(`/api/v1/notes/${createdNoteId}/pin`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).to.equal(200);
      expect(res.body.data.isPinned).to.be.true;
    });

    it('should soft delete note to trash and restore it', async () => {
      const delRes = await request(app)
        .delete(`/api/v1/notes/${createdNoteId}`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(delRes.status).to.equal(200);
      expect(delRes.body.data.isTrashed).to.be.true;

      const activeRes = await request(app)
        .get('/api/v1/notes?view=all')
        .set('Authorization', `Bearer ${user1Token}`);

      const found = activeRes.body.data.find((n) => n._id === createdNoteId);
      expect(found).to.be.undefined;

      const restoreRes = await request(app)
        .patch(`/api/v1/notes/${createdNoteId}/restore`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(restoreRes.status).to.equal(200);
      expect(restoreRes.body.data.isTrashed).to.be.false;
    });
  });
});
