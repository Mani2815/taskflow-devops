const { describe, it, beforeEach, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');

const app = require('../app');
const Task = require('../models/Task');
const pkg = require('../package.json');

describe('TaskFlow Application API & Health Tests', () => {
  let store = [];

  function cloneTask(task) {
    return { ...task };
  }

  beforeEach(() => {
    store = [
      {
        _id: new mongoose.Types.ObjectId('65f1a2b3c4d5e6f7a8b9c001'),
        id: '65f1a2b3c4d5e6f7a8b9c001',
        title: 'Write Dockerfile',
        description: 'Containerize the Node.js application',
        status: 'completed',
        createdAt: new Date('2026-01-01T10:00:00.000Z'),
        updatedAt: new Date('2026-01-01T11:00:00.000Z')
      },
      {
        _id: new mongoose.Types.ObjectId('65f1a2b3c4d5e6f7a8b9c002'),
        id: '65f1a2b3c4d5e6f7a8b9c002',
        title: 'Configure Docker Compose',
        description: 'Connect app and mongodb services',
        status: 'pending',
        createdAt: new Date('2026-01-02T10:00:00.000Z'),
        updatedAt: new Date('2026-01-02T10:00:00.000Z')
      }
    ];

    mock.method(Task, 'find', (query = {}) => ({
      sort: async () => {
        const filtered = store.filter((item) => {
          if (query.status && item.status !== query.status) {
            return false;
          }
          return true;
        });
        return [...filtered]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .map(cloneTask);
      }
    }));

    mock.method(Task, 'create', async (payload) => {
      const now = new Date();
      const oid = new mongoose.Types.ObjectId();
      const created = {
        _id: oid,
        id: oid.toString(),
        title: payload.title,
        description: payload.description || '',
        status: payload.status || 'pending',
        createdAt: now,
        updatedAt: now
      };
      store.push(created);
      return cloneTask(created);
    });

    mock.method(Task, 'findByIdAndUpdate', async (id, updates) => {
      const index = store.findIndex((item) => item.id === id);
      if (index === -1) {
        return null;
      }
      store[index] = {
        ...store[index],
        ...updates,
        updatedAt: new Date()
      };
      return cloneTask(store[index]);
    });

    mock.method(Task, 'findByIdAndDelete', async (id) => {
      const index = store.findIndex((item) => item.id === id);
      if (index === -1) {
        return null;
      }
      const [removed] = store.splice(index, 1);
      return cloneTask(removed);
    });
  });

  afterEach(() => {
    mock.restoreAll();
  });

  it('GET / returns the HTML application homepage', async () => {
    const res = await request(app).get('/');
    assert.equal(res.status, 200);
    assert.match(res.headers['content-type'], /text\/html/);
    assert.match(res.text, /TaskFlow/);
  });

  it('GET /health returns application liveness status', async () => {
    const res = await request(app).get('/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.service, 'taskflow');
    assert.equal(typeof res.body.uptime, 'number');
  });

  it('GET /ready returns 503 when MongoDB is disconnected', async () => {
    const res = await request(app).get('/ready');
    assert.equal(res.status, 503);
    assert.equal(res.body.status, 'not_ready');
    assert.equal(res.body.database, 'disconnected');
  });

  it('GET /version returns application version metadata', async () => {
    const res = await request(app).get('/version');
    assert.equal(res.status, 200);
    assert.equal(res.body.name, pkg.name);
    assert.equal(res.body.version, pkg.version);
  });

  it('GET /api/tasks retrieves all tasks and summary counts', async () => {
    const res = await request(app).get('/api/tasks');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.count, 2);
    assert.deepEqual(res.body.counts, { total: 2, completed: 1, pending: 1 });
    assert.equal(res.body.data.length, 2);
  });

  it('POST /api/tasks creates a new task with valid input', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({
        title: 'Push image to Docker Hub',
        description: 'Tag and push v1 image',
        status: 'pending'
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.title, 'Push image to Docker Hub');
    assert.equal(res.body.data.status, 'pending');
    assert.ok(res.body.data.id);
    assert.equal(store.length, 3);
  });

  it('POST /api/tasks rejects missing or invalid task input with 400', async () => {
    const missingTitle = await request(app).post('/api/tasks').send({ description: 'No title' });
    assert.equal(missingTitle.status, 400);
    assert.equal(missingTitle.body.success, false);

    const invalidStatus = await request(app)
      .post('/api/tasks')
      .send({ title: 'Bad status', status: 'archived' });
    assert.equal(invalidStatus.status, 400);
    assert.equal(invalidStatus.body.success, false);
  });

  it('PUT /api/tasks/:id updates an existing task', async () => {
    const targetId = '65f1a2b3c4d5e6f7a8b9c002';
    const res = await request(app)
      .put(`/api/tasks/${targetId}`)
      .send({ status: 'completed', title: 'Configure Docker Compose v2' });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'completed');
    assert.equal(res.body.data.title, 'Configure Docker Compose v2');
  });

  it('PUT /api/tasks/:id returns 400 for invalid ID and 404 for unknown ID', async () => {
    const invalidRes = await request(app)
      .put('/api/tasks/invalid-object-id')
      .send({ status: 'completed' });
    assert.equal(invalidRes.status, 400);

    const notFoundRes = await request(app)
      .put('/api/tasks/65f1a2b3c4d5e6f7a8b9c999')
      .send({ status: 'completed' });
    assert.equal(notFoundRes.status, 404);
  });

  it('DELETE /api/tasks/:id deletes an existing task and handles missing IDs', async () => {
    const targetId = '65f1a2b3c4d5e6f7a8b9c001';
    const res = await request(app).delete(`/api/tasks/${targetId}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(store.length, 1);

    const invalidRes = await request(app).delete('/api/tasks/bad-id');
    assert.equal(invalidRes.status, 400);

    const missingRes = await request(app).delete('/api/tasks/65f1a2b3c4d5e6f7a8b9c999');
    assert.equal(missingRes.status, 404);
  });

  it('handles malformed JSON, unknown API routes, and database errors cleanly', async () => {
    const badJsonRes = await request(app)
      .post('/api/tasks')
      .set('Content-Type', 'application/json')
      .send('{"title":');
    assert.equal(badJsonRes.status, 400);
    assert.equal(badJsonRes.body.error, 'Invalid JSON payload');

    const unknownRouteRes = await request(app).get('/api/unknown');
    assert.equal(unknownRouteRes.status, 404);

    mock.restoreAll();
    mock.method(Task, 'find', () => ({
      sort: async () => {
        throw new Error('Simulated database failure');
      }
    }));

    const dbErrRes = await request(app).get('/api/tasks');
    assert.equal(dbErrRes.status, 500);
    assert.equal(dbErrRes.body.success, false);
    assert.equal(dbErrRes.body.error, 'Simulated database failure');
  });
  it('GET /api/tasks?status=pending|completed|all filters tasks by status', async () => {
    const allRes = await request(app).get('/api/tasks?status=all');
    assert.equal(allRes.status, 200);
    assert.equal(allRes.body.filter, 'all');
    assert.equal(allRes.body.data.length, 2);

    const pendingRes = await request(app).get('/api/tasks?status=pending');
    assert.equal(pendingRes.status, 200);
    assert.equal(pendingRes.body.filter, 'pending');
    assert.equal(pendingRes.body.data.length, 1);
    assert.equal(pendingRes.body.data[0].status, 'pending');
    assert.deepEqual(pendingRes.body.counts, { total: 2, completed: 1, pending: 1 });

    const completedRes = await request(app).get('/api/tasks?status=completed');
    assert.equal(completedRes.status, 200);
    assert.equal(completedRes.body.filter, 'completed');
    assert.equal(completedRes.body.data.length, 1);
    assert.equal(completedRes.body.data[0].status, 'completed');

    const invalidFilterRes = await request(app).get('/api/tasks?status=invalid');
    assert.equal(invalidFilterRes.status, 400);
    assert.equal(invalidFilterRes.body.success, false);
  });
});
