const request = require('supertest');
const bcrypt = require('bcryptjs');
const { createApp } = require('../src/app');
const { createDatabase } = require('../src/db');

const NOW = new Date('2030-01-01T12:00:00.000Z');

/** Builds an isolated app with a controllable clock. SQLite ':memory:' is for tests only. */
function setup() {
  const clock = { now: NOW };
  const db = createDatabase(':memory:');
  const app = createApp({ db, jwtSecret: 'test-secret', now: () => clock.now });
  return { app, db, clock };
}

async function userToken(app, email = 'user@example.com') {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test User', email, password: 'password123' });
  return res.body.token;
}

async function adminToken(app, db) {
  db.prepare("INSERT INTO users (name, email, password_hash, role) VALUES ('Admin', 'admin@example.com', ?, 'admin')")
    .run(bcrypt.hashSync('password123', 4));
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@example.com', password: 'password123' });
  return res.body.token;
}

const bearer = (token) => ({ Authorization: `Bearer ${token}` });

const eventData = (overrides = {}) => ({
  code: 'ROCK-1',
  name: 'Rock Night',
  venue: 'City Arena',
  category: 'concert',
  startsAt: '2030-06-01T18:00:00.000Z',
  price: 499.5,
  seatsAvailable: 100,
  ...overrides,
});

module.exports = { NOW, setup, userToken, adminToken, bearer, eventData };
