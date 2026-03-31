/**
 * Tests for the users CRUD routes.
 *
 * State isolation strategy: the users array and nextId counter live in module
 * scope inside src/routes/users.ts with no exported reset function.  To get a
 * clean slate for each top-level describe block we call jest.isolateModules()
 * inside beforeAll and re-require the Express app.  Within a single describe
 * block tests are sequenced intentionally so that state built up by one test
 * (e.g. POST creating a user) is visible to the next (e.g. GET returning it).
 */

import type { Express } from 'express';
import supertest from 'supertest';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

type RequestAgent = ReturnType<typeof supertest>;

/**
 * Returns a fresh { app, request } pair by isolating the module registry so
 * that the in-memory users array and nextId counter start from zero.
 */
function freshApp(): { app: Express; request: RequestAgent } {
  let app!: Express;
  jest.isolateModules(() => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    app = require('../app').default as Express;
  });
  return { app, request: supertest(app) };
}

// ---------------------------------------------------------------------------
// GET /api/users
// ---------------------------------------------------------------------------

describe('GET /api/users', () => {
  let request: RequestAgent;

  beforeAll(() => {
    ({ request } = freshApp());
  });

  it('returns 200 with an empty array when no users exist', async () => {
    const res = await request.get('/api/users');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('returns 200 with all users after one is created', async () => {
    // Seed one user directly via the API so we stay in-process
    await request
      .post('/api/users')
      .send({ name: 'Alice', age: 30, hobbies: ['reading'] });

    const res = await request.get('/api/users');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({ id: 1, name: 'Alice', age: 30, hobbies: ['reading'] });
  });

  it('returns all users when multiple users exist', async () => {
    await request
      .post('/api/users')
      .send({ name: 'Bob', age: 25, hobbies: ['cycling', 'gaming'] });

    const res = await request.get('/api/users');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[1]).toMatchObject({ id: 2, name: 'Bob', age: 25 });
  });
});

// ---------------------------------------------------------------------------
// GET /api/users/:id
// ---------------------------------------------------------------------------

describe('GET /api/users/:id', () => {
  let request: RequestAgent;

  beforeAll(async () => {
    ({ request } = freshApp());
    // Seed one user so we have something to retrieve
    await request
      .post('/api/users')
      .send({ name: 'Carol', age: 22, hobbies: ['painting'] });
  });

  it('returns 200 with the correct user when the id exists', async () => {
    const res = await request.get('/api/users/1');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: 1, name: 'Carol', age: 22, hobbies: ['painting'] });
  });

  it('returns 404 with an error message when the id does not exist', async () => {
    const res = await request.get('/api/users/999');
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ error: 'User not found' });
  });

  it('returns 404 when id is a valid number but no user has that id', async () => {
    const res = await request.get('/api/users/0');
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ error: 'User not found' });
  });
});

// ---------------------------------------------------------------------------
// POST /api/users
// ---------------------------------------------------------------------------

describe('POST /api/users', () => {
  let request: RequestAgent;

  beforeAll(() => {
    ({ request } = freshApp());
  });

  it('returns 201 with the created user including an auto-incremented id', async () => {
    const res = await request
      .post('/api/users')
      .send({ name: 'Dave', age: 35, hobbies: ['hiking'] });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: 1, name: 'Dave', age: 35, hobbies: ['hiking'] });
  });

  it('auto-increments id for a second user', async () => {
    const res = await request
      .post('/api/users')
      .send({ name: 'Eve', age: 28, hobbies: [] });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: 2, name: 'Eve', age: 28, hobbies: [] });
  });

  it('accepts age: 0 as a valid value (falsy but not undefined)', async () => {
    const res = await request
      .post('/api/users')
      .send({ name: 'Frank', age: 0, hobbies: ['napping'] });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: 3, name: 'Frank', age: 0 });
  });

  it('accepts an empty hobbies array', async () => {
    const res = await request
      .post('/api/users')
      .send({ name: 'Grace', age: 40, hobbies: [] });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ hobbies: [] });
  });

  it('returns 400 when name is missing', async () => {
    const res = await request
      .post('/api/users')
      .send({ age: 25, hobbies: ['reading'] });

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ error: 'name, age, and hobbies (array) are required' });
  });

  it('returns 400 when age is missing', async () => {
    const res = await request
      .post('/api/users')
      .send({ name: 'Henry', hobbies: ['reading'] });

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ error: 'name, age, and hobbies (array) are required' });
  });

  it('returns 400 when hobbies is missing', async () => {
    const res = await request
      .post('/api/users')
      .send({ name: 'Ivy', age: 20 });

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ error: 'name, age, and hobbies (array) are required' });
  });

  it('returns 400 when hobbies is not an array', async () => {
    const res = await request
      .post('/api/users')
      .send({ name: 'Jack', age: 30, hobbies: 'reading' });

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ error: 'name, age, and hobbies (array) are required' });
  });

  it('returns 400 when the request body is empty', async () => {
    const res = await request.post('/api/users').send({});

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ error: 'name, age, and hobbies (array) are required' });
  });

  it('does not create a user when validation fails', async () => {
    // Count before
    const before = await request.get('/api/users');
    const countBefore: number = (before.body as unknown[]).length;

    await request.post('/api/users').send({ name: '', age: 10, hobbies: ['x'] });

    const after = await request.get('/api/users');
    expect((after.body as unknown[]).length).toBe(countBefore);
  });
});

// ---------------------------------------------------------------------------
// PUT /api/users/:id
// ---------------------------------------------------------------------------

describe('PUT /api/users/:id', () => {
  let request: RequestAgent;

  beforeAll(async () => {
    ({ request } = freshApp());
    // Seed a user to update
    await request
      .post('/api/users')
      .send({ name: 'Karen', age: 45, hobbies: ['yoga'] });
  });

  it('returns 200 with the updated user when the id exists and body is valid', async () => {
    const res = await request
      .put('/api/users/1')
      .send({ name: 'Karen Updated', age: 46, hobbies: ['yoga', 'pilates'] });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: 1,
      name: 'Karen Updated',
      age: 46,
      hobbies: ['yoga', 'pilates'],
    });
  });

  it('persists the update — a subsequent GET reflects the new values', async () => {
    const res = await request.get('/api/users/1');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: 'Karen Updated', age: 46 });
  });

  it('returns 404 when the id does not exist', async () => {
    const res = await request
      .put('/api/users/999')
      .send({ name: 'Nobody', age: 1, hobbies: [] });

    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ error: 'User not found' });
  });

  it('returns 400 when name is missing', async () => {
    const res = await request
      .put('/api/users/1')
      .send({ age: 46, hobbies: ['yoga'] });

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ error: 'name, age, and hobbies (array) are required' });
  });

  it('returns 400 when age is missing', async () => {
    const res = await request
      .put('/api/users/1')
      .send({ name: 'Karen', hobbies: ['yoga'] });

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ error: 'name, age, and hobbies (array) are required' });
  });

  it('returns 400 when hobbies is not an array', async () => {
    const res = await request
      .put('/api/users/1')
      .send({ name: 'Karen', age: 46, hobbies: 'yoga' });

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ error: 'name, age, and hobbies (array) are required' });
  });

  it('checks for existence before validating body — 404 takes priority over 400', async () => {
    // id 999 does not exist; body is also invalid — route checks existence first
    const res = await request
      .put('/api/users/999')
      .send({ name: '', age: undefined, hobbies: 'not-array' });

    expect(res.status).toBe(404);
  });
});

// ---------------------------------------------------------------------------
// DELETE /api/users/:id
// ---------------------------------------------------------------------------

describe('DELETE /api/users/:id', () => {
  let request: RequestAgent;

  beforeAll(async () => {
    ({ request } = freshApp());
    // Seed two users so we can verify independent deletions
    await request.post('/api/users').send({ name: 'Leo', age: 33, hobbies: [] });
    await request.post('/api/users').send({ name: 'Mia', age: 29, hobbies: ['dancing'] });
  });

  it('returns 204 with no body when the user exists', async () => {
    const res = await request.delete('/api/users/1');
    expect(res.status).toBe(204);
    expect(res.body).toEqual({});
  });

  it('removes the user so a subsequent GET returns 404', async () => {
    const res = await request.get('/api/users/1');
    expect(res.status).toBe(404);
  });

  it('does not affect other users when one is deleted', async () => {
    const res = await request.get('/api/users/2');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: 2, name: 'Mia' });
  });

  it('returns 404 when the id does not exist', async () => {
    const res = await request.delete('/api/users/999');
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ error: 'User not found' });
  });

  it('returns 404 when attempting to delete the same user twice', async () => {
    // id 1 was already deleted in the first test in this block
    const res = await request.delete('/api/users/1');
    expect(res.status).toBe(404);
  });
});

// ---------------------------------------------------------------------------
// Global middleware behaviour
// ---------------------------------------------------------------------------

describe('Global middleware', () => {
  let request: RequestAgent;

  beforeAll(() => {
    ({ request } = freshApp());
  });

  it('notFoundHandler — returns 404 for a route that does not exist under /api', async () => {
    const res = await request.get('/api/does-not-exist');
    expect(res.status).toBe(404);
  });

  it('notFoundHandler — returns 404 for a completely unknown top-level path', async () => {
    const res = await request.get('/unknown-path');
    expect(res.status).toBe(404);
  });

  it('errorHandler — returns JSON error body (not an HTML stack trace)', async () => {
    // Trigger a known AppError path
    const res = await request.get('/api/users/9999');
    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(res.body).toHaveProperty('error');
  });

  it('express.json() middleware — returns 400 for a malformed JSON body', async () => {
    const res = await request
      .post('/api/users')
      .set('Content-Type', 'application/json')
      .send('{ bad json }');

    // Express 5 body-parser emits a SyntaxError which the global errorHandler
    // maps to 400 (the error is passed to next() by express.json internally)
    expect(res.status).toBe(400);
  });
});
