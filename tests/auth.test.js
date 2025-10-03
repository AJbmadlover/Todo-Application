// tests/auth.test.js
const request = require('supertest');
const app = require('../app');
const testDB = require('./setupTestDB');
const User = require('../models/User');

beforeAll(async () => {
  await testDB.connect();
});
afterAll(async () => await testDB.closeDatabase());
afterEach(async () => await testDB.clearDatabase());

test('signs up a user and redirects to dashboard', async () => {
  const res = await request(app)
    .post('/signup')
    .send({ username: 'alice', password: 'password123' });
  expect(res.status).toBe(302);
  expect(res.headers.location).toBe('/dashboard');

  const user = await User.findOne({ username: 'alice' });
  expect(user).toBeTruthy();
});

test('login with wrong password fails', async () => {
  const bcrypt = require('bcryptjs');
  await User.create({ username: 'bob', passwordHash: await bcrypt.hash('secret', 12) });

  const res = await request(app)
    .post('/login')
    .send({ username: 'bob', password: 'wrong' });

  expect(res.status).toBe(400);
});
