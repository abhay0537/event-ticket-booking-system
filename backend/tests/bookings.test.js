const request = require('supertest');
const { setup, userToken, adminToken, bearer, eventData } = require('./helpers');

let app, db, clock, admin, user, other;
beforeEach(async () => {
  ({ app, db, clock } = setup());
  admin = await adminToken(app, db);
  user = await userToken(app);
  other = await userToken(app, 'other@example.com');
  await request(app).post('/api/events').set(bearer(admin))
    .send(eventData({ price: 19.99, seatsAvailable: 5 }));
});

const post = (url, token, body) => request(app).post(url).set(bearer(token)).send(body);
const book = (tickets, token = user) => post('/api/events/1/book', token, { tickets });
const cancel = (id, token = user) => post(`/api/bookings/${id}/cancel`, token);
const mine = async (token = user) => (await request(app).get('/api/bookings/me').set(bearer(token))).body;
const seats = () => db.prepare('SELECT seats_available AS n FROM events WHERE id = 1').get().n;
const startEvent = () => { clock.now = new Date('2030-06-01T18:00:00.000Z'); };

describe('booking tickets', () => {
  it('stores the booking and reduces the seats', async () => {
    const res = await book(3);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      eventId: 1, tickets: 3, totalPrice: 59.97, status: 'confirmed', bookedAt: clock.now.toISOString(),
    });
    expect(seats()).toBe(2);
  });

  it('allows booking every remaining seat', async () => {
    expect((await book(5)).status).toBe(201);
    expect(seats()).toBe(0);
  });

  it.each([0, -1, 1.5, '2', null, undefined])('rejects a ticket count of %p', async (tickets) => {
    expect((await book(tickets)).status).toBe(400);
    expect(seats()).toBe(5);
  });

  it('rejects more tickets than are available', async () => {
    const res = await book(6);
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/seats/i);
    expect(seats()).toBe(5);
  });

  it('rejects an event that has started', async () => {
    startEvent();
    expect((await book(1)).status).toBe(409);
    expect(seats()).toBe(5);
  });

  it('returns 404 for an unknown event', async () => {
    expect((await post('/api/events/99/book', user, { tickets: 1 })).status).toBe(404);
  });

  it('keeps the price paid when the event price changes later', async () => {
    await book(2);
    await request(app).put('/api/events/1').set(bearer(admin)).send(eventData({ price: 100 }));
    expect((await mine())[0].totalPrice).toBe(39.98);
  });
});

describe('adding seats', () => {
  it('lets an admin add seats', async () => {
    const res = await post('/api/events/1/add-seats', admin, { seats: 50 });
    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(55);
  });

  it('forbids normal users', async () => {
    expect((await post('/api/events/1/add-seats', user, { seats: 50 })).status).toBe(403);
  });

  it.each([0, -5, 2.5, '10'])('rejects %p seats', async (count) => {
    expect((await post('/api/events/1/add-seats', admin, { seats: count })).status).toBe(400);
    expect(seats()).toBe(5);
  });
});

describe('my bookings and cancellation', () => {
  it('lists only the caller\'s bookings with event details', async () => {
    await book(1);
    await book(1, other);
    const list = await mine();
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ event: { name: 'Rock Night', venue: 'City Arena' }, canCancel: true });
  });

  it('cancels a booking and returns the seats', async () => {
    await book(2);
    const res = await cancel(1);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'cancelled', canCancel: false });
    expect(seats()).toBe(5);
  });

  it('cannot cancel twice', async () => {
    await book(2);
    await cancel(1);
    expect((await cancel(1)).status).toBe(409);
    expect(seats()).toBe(5);
  });

  it.each([['another user', () => other], ['an admin', () => admin]])('forbids %s', async (_who, token) => {
    await book(2);
    expect((await cancel(1, token())).status).toBe(403);
    expect(seats()).toBe(3);
  });

  it('cannot cancel once the event has started', async () => {
    await book(2);
    startEvent();
    expect((await cancel(1)).status).toBe(409);
    expect((await mine())[0].canCancel).toBe(false);
  });

  it('returns 404 for an unknown booking', async () => {
    expect((await cancel(42)).status).toBe(404);
  });

  it('refuses to delete an event that has booking records', async () => {
    await book(1);
    const res = await request(app).delete('/api/events/1').set(bearer(admin));
    expect(res.status).toBe(409);
  });
});
