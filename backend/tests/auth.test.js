const request = require('supertest');
const { setup } = require('./helpers');

const user = { name: 'Asha', email: 'asha@example.com', password: 'password123' };
const register = (app, body = user) => request(app).post('/api/auth/register').send(body);

describe('POST /api/auth/register', () => {
  it('creates a user and returns a token without the password', async () => {
    const res = await register(setup().app);
    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({ id: 1, name: 'Asha', email: 'asha@example.com', role: 'user' });
  });

  it('never lets the client choose the admin role', async () => {
    const res = await register(setup().app, { ...user, role: 'admin' });
    expect(res.body.user.role).toBe('user');
  });

  it('rejects a duplicate email, ignoring case', async () => {
    const { app } = setup();
    await register(app);
    const res = await register(app, { ...user, email: 'ASHA@example.com' });
    expect(res.status).toBe(409);
  });

  it.each([
    ['missing name', { name: ' ' }],
    ['bad email', { email: 'nope' }],
    ['short password', { password: '123' }],
    ['password over 72 bytes', { password: 'a'.repeat(73) }],
  ])('rejects %s', async (_label, change) => {
    const res = await register(setup().app, { ...user, ...change });
    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
  });

  it('rejects malformed JSON with 400', async () => {
    const res = await request(setup().app)
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{bad');
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  it('returns a token for valid credentials', async () => {
    const { app } = setup();
    await register(app);
    const res = await request(app).post('/api/auth/login').send(user);
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
  });

  it.each([
    ['wrong password', { email: user.email, password: 'wrongpass1' }],
    ['unknown email', { email: 'x@example.com', password: user.password }],
    ['empty body', {}],
  ])('rejects %s with 401', async (_label, body) => {
    const { app } = setup();
    await register(app);
    const res = await request(app).post('/api/auth/login').send(body);
    expect(res.status).toBe(401);
  });
});
