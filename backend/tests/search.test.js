const request = require('supertest');
const { setup, userToken, adminToken, bearer, eventData } = require('./helpers');

let app, user;
beforeAll(async () => {
  const ctx = setup();
  app = ctx.app;
  const admin = await adminToken(app, ctx.db);
  user = await userToken(app);
  const events = [
    eventData({ code: 'A', name: 'Rock Night', venue: 'City Arena', price: 500, startsAt: '2030-03-10T18:00:00Z' }),
    eventData({ code: 'B', name: 'Tech Summit', venue: 'Expo Hall', category: 'conference', price: 2000, startsAt: '2030-04-15T09:00:00Z' }),
    eventData({ code: 'C', name: '100% Comedy', venue: 'Town Theatre', category: 'theatre', price: 300, startsAt: '2030-05-20T19:00:00Z' }),
    eventData({ code: 'OLD', name: 'Rock Past', startsAt: '2029-01-01T10:00:00Z' }),
  ];
  for (const event of events) {
    await request(app).post('/api/events').set(bearer(admin)).send(event);
  }
});

const search = (query) => request(app).get('/api/events/search').query(query).set(bearer(user));

describe('GET /api/events/search', () => {
  it.each([
    [{ name: 'rock' }, ['A']],
    [{ venue: 'hall' }, ['B']],
    [{ category: 'Theatre' }, ['C']],
    [{ from: '2030-04-01', to: '2030-04-15' }, ['B']],
    [{ minPrice: 400, maxPrice: 1000 }, ['A']],
    [{ name: '%' }, ['C']],
    [{ name: 'rock', category: 'conference' }, []],
    [{}, ['A', 'B', 'C']],
  ])('filters upcoming events by %o', async (query, codes) => {
    const res = await search(query);
    expect(res.status).toBe(200);
    expect(res.body.map((e) => e.code)).toEqual(codes);
  });

  it.each([
    { from: 'yesterday' },
    { to: '2030-02-30' },
    { minPrice: 'cheap' },
    { minPrice: 10, maxPrice: 5 },
    { from: '2030-05-01', to: '2030-04-01' },
    { name: ['a', 'b'] },
  ])('rejects invalid filters %o', async (query) => {
    expect((await search(query)).status).toBe(400);
  });
});
