// tests/tasks.test.js
const request = require('supertest');
const app = require('../app');
const testDB = require('./setupTestDB');
const User = require('../models/User');
const Task = require('../models/Task');
const bcrypt = require('bcryptjs');

let agent; // persist cookies
let userId;

beforeAll(async () => {
  await testDB.connect();
});
afterAll(async () => await testDB.closeDatabase());
afterEach(async () => await testDB.clearDatabase());

async function loginAndGetAgent() {
  const pw = await bcrypt.hash('pass1234', 12);
  const user = await User.create({ username: 'tester', passwordHash: pw });
  userId = user._id;
  const a = request.agent(app);
  await a.post('/login').send({ username: 'tester', password: 'pass1234' });
  return a;
}

test('create and complete a task', async () => {
  agent = await loginAndGetAgent();
  const resCreate = await agent.post('/dashboard').send({ title: 'Write tests', description: 'Important' });
  expect(resCreate.status).toBe(302);

  const tasks = await Task.find({ userId });
  expect(tasks.length).toBe(1);
  expect(tasks[0].status).toBe('pending');

  // mark complete
  const resComplete = await agent.post(`/dashboard/${tasks[0]._id}/complete`).send();
  expect(resComplete.status).toBe(302);

  const updated = await Task.findById(tasks[0]._1d);
  // small fix: get fresh
  const ref = await Task.findOne({ _id: tasks[0]._id });
  expect(ref.status).toBe('completed');
});
