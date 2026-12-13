import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bookingBlock, toQuery, toLocalInput } from '../src/rules.js';

const now = new Date('2030-01-01T00:00:00Z');
const event = { startsAt: '2030-02-01T00:00:00Z', seatsAvailable: 2 };

test('booking is blocked when sold out or started', () => {
  assert.equal(bookingBlock(event, now), null);
  assert.equal(bookingBlock({ ...event, seatsAvailable: 0 }, now), 'Sold out');
  assert.equal(bookingBlock({ ...event, startsAt: '2029-01-01T00:00:00Z' }, now), 'Started');
});

test('empty filters are left out of the query', () => {
  assert.equal(toQuery({ name: 'rock', venue: '', minPrice: '0' }), 'name=rock&minPrice=0');
});

test('date input value round-trips to the same instant', () => {
  const iso = '2030-06-01T18:00:00.000Z';
  assert.equal(new Date(toLocalInput(iso)).toISOString(), iso);
});
