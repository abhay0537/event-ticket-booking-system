const request = require('supertest');
const { setup, userToken, adminToken, bearer, eventData } = require('./helpers');

let app, db, admin, user;
beforeEach(async () => {
  ({ app, db } = setup());
  admin = await adminToken(app, db);
  user = await userToken(app);
});

const create = (body = eventData(), token = admin) =>
  request(app).post('/api/events').set(bearer(token)).send(body);
const list = () => request(app).get('/api/events').set(bearer(user));

describe('event management', () => {
  it('requires a valid token', async () => {
    expect((await request(app).get('/api/events')).status).toBe(401);
    expect((await request(app).get('/api/events').set(bearer('junk'))).status).toBe(401);
  });

  it('lets an admin create an event', async () => {
    const res = await create();
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: 1, ...eventData() });
  });

  it('forbids normal users from creating, updating and deleting', async () => {
    await create();
    expect((await create(eventData({ code: 'B' }), user)).status).toBe(403);
    expect((await request(app).put('/api/events/1').set(bearer(user)).send(eventData())).status).toBe(403);
    expect((await request(app).delete('/api/events/1').set(bearer(user))).status).toBe(403);
  });

  it.each([
    ['blank code', { code: '' }],
    ['blank name', { name: ' ' }],
    ['missing venue', { venue: undefined }],
    ['blank category', { category: '' }],
    ['date without timezone', { startsAt: '2030-06-01T18:00' }],
    ['impossible date', { startsAt: '2030-02-30T18:00:00Z' }],
    ['negative price', { price: -1 }],
    ['price as text', { price: '10' }],
    ['fractional seats', { seatsAvailable: 1.5 }],
    ['negative seats', { seatsAvailable: -1 }],
  ])('rejects %s', async (_label, change) => {
    expect((await create(eventData(change))).status).toBe(400);
  });

  it('rejects a duplicate event code on create', async () => {
    await create();
    const res = await create(eventData({ code: 'rock-1' }));
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/code/i);
  });

  it('rejects changing a code to one already in use', async () => {
    await create();
    await create(eventData({ code: 'B' }));
    const res = await request(app).put('/api/events/2').set(bearer(admin)).send(eventData());
    expect(res.status).toBe(409);
  });

  it('updates an event, keeping seats when they are omitted', async () => {
    await create();
    const res = await request(app).put('/api/events/1').set(bearer(admin))
      .send(eventData({ name: 'New Name', seatsAvailable: undefined }));
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: 'New Name', seatsAvailable: 100 });
  });

  it('deletes an event', async () => {
    await create();
    expect((await request(app).delete('/api/events/1').set(bearer(admin))).status).toBe(204);
    expect((await list()).body).toEqual([]);
  });

  it('returns 404 for an unknown event', async () => {
    expect((await request(app).put('/api/events/9').set(bearer(admin)).send(eventData())).status).toBe(404);
    expect((await request(app).delete('/api/events/abc').set(bearer(admin))).status).toBe(404);
  });

  it('lists only upcoming events, soonest first', async () => {
    await create(eventData({ code: 'LATE', startsAt: '2030-09-01T10:00:00Z' }));
    await create(eventData({ code: 'SOON', startsAt: '2030-02-01T10:00:00Z' }));
    await create(eventData({ code: 'PAST', startsAt: '2029-01-01T10:00:00Z' }));
    expect((await list()).body.map((e) => e.code)).toEqual(['SOON', 'LATE']);
  });
});
